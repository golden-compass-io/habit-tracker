-- Extend habit_frequency enum to support monthly
ALTER TYPE habit_frequency ADD VALUE 'monthly';

-- Add goals table for weekly/monthly targets
CREATE TABLE habit_goals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    goal_type VARCHAR(20) NOT NULL CHECK (goal_type IN ('weekly', 'monthly')),
    target_value INTEGER NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    current_value INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(habit_id, goal_type, period_start)
);

-- Add weekly/monthly tracking to habit_logs
ALTER TABLE habit_logs ADD COLUMN goal_contribution BOOLEAN DEFAULT true;

-- Create indexes for better performance
CREATE INDEX idx_habit_goals_user_id ON habit_goals(user_id);
CREATE INDEX idx_habit_goals_habit_id ON habit_goals(habit_id);
CREATE INDEX idx_habit_goals_period ON habit_goals(period_start, period_end);
CREATE INDEX idx_habit_goals_status ON habit_goals(status);

-- Add trigger for habit_goals updated_at
CREATE TRIGGER update_habit_goals_updated_at 
    BEFORE UPDATE ON habit_goals 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security for habit_goals
ALTER TABLE habit_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own habit goals" ON habit_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own habit goals" ON habit_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own habit goals" ON habit_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own habit goals" ON habit_goals FOR DELETE USING (auth.uid() = user_id);

-- Function to automatically create goals for habits
CREATE OR REPLACE FUNCTION create_habit_goals()
RETURNS TRIGGER AS $$
DECLARE
    current_week_start DATE;
    current_week_end DATE;
    current_month_start DATE;
    current_month_end DATE;
BEGIN
    -- Calculate current week (Monday to Sunday)
    current_week_start := DATE_TRUNC('week', CURRENT_DATE)::DATE;
    current_week_end := current_week_start + INTERVAL '6 days';
    
    -- Calculate current month
    current_month_start := DATE_TRUNC('month', CURRENT_DATE)::DATE;
    current_month_end := (DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month - 1 day')::DATE;
    
    -- Create weekly goal if habit is daily and none exists
    IF NEW.frequency = 'daily' THEN
        INSERT INTO habit_goals (user_id, habit_id, goal_type, target_value, period_start, period_end)
        VALUES (
            NEW.user_id, 
            NEW.id, 
            'weekly', 
            NEW.target_value * 7, -- Daily target * 7 days
            current_week_start, 
            current_week_end
        )
        ON CONFLICT (habit_id, goal_type, period_start) DO NOTHING;
        
        -- Create monthly goal
        INSERT INTO habit_goals (user_id, habit_id, goal_type, target_value, period_start, period_end)
        VALUES (
            NEW.user_id, 
            NEW.id, 
            'monthly', 
            NEW.target_value * 30, -- Approximate monthly target
            current_month_start, 
            current_month_end
        )
        ON CONFLICT (habit_id, goal_type, period_start) DO NOTHING;
    END IF;
    
    -- Create weekly goal if habit is weekly
    IF NEW.frequency = 'weekly' THEN
        INSERT INTO habit_goals (user_id, habit_id, goal_type, target_value, period_start, period_end)
        VALUES (
            NEW.user_id, 
            NEW.id, 
            'weekly', 
            NEW.target_value,
            current_week_start, 
            current_week_end
        )
        ON CONFLICT (habit_id, goal_type, period_start) DO NOTHING;
        
        -- Create monthly goal (4 weeks)
        INSERT INTO habit_goals (user_id, habit_id, goal_type, target_value, period_start, period_end)
        VALUES (
            NEW.user_id, 
            NEW.id, 
            'monthly', 
            NEW.target_value * 4,
            current_month_start, 
            current_month_end
        )
        ON CONFLICT (habit_id, goal_type, period_start) DO NOTHING;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic goal creation
CREATE TRIGGER create_goals_for_new_habit
    AFTER INSERT ON habits
    FOR EACH ROW EXECUTE FUNCTION create_habit_goals();

-- Function to update goal progress when habit is logged
CREATE OR REPLACE FUNCTION update_goal_progress()
RETURNS TRIGGER AS $$
DECLARE
    weekly_goal_record RECORD;
    monthly_goal_record RECORD;
    log_date DATE;
BEGIN
    log_date := NEW.date::DATE;
    
    -- Update weekly goal
    SELECT * INTO weekly_goal_record
    FROM habit_goals 
    WHERE habit_id = NEW.habit_id 
    AND goal_type = 'weekly'
    AND period_start <= log_date 
    AND period_end >= log_date
    AND status = 'active';
    
    IF FOUND THEN
        UPDATE habit_goals 
        SET current_value = (
            SELECT COALESCE(SUM(hl.value), 0)
            FROM habit_logs hl
            WHERE hl.habit_id = weekly_goal_record.habit_id
            AND hl.date >= weekly_goal_record.period_start
            AND hl.date <= weekly_goal_record.period_end
            AND hl.goal_contribution = true
        ),
        status = CASE 
            WHEN current_value >= target_value THEN 'completed'
            ELSE 'active'
        END,
        updated_at = NOW()
        WHERE id = weekly_goal_record.id;
    END IF;
    
    -- Update monthly goal
    SELECT * INTO monthly_goal_record
    FROM habit_goals 
    WHERE habit_id = NEW.habit_id 
    AND goal_type = 'monthly'
    AND period_start <= log_date 
    AND period_end >= log_date
    AND status = 'active';
    
    IF FOUND THEN
        UPDATE habit_goals 
        SET current_value = (
            SELECT COALESCE(SUM(hl.value), 0)
            FROM habit_logs hl
            WHERE hl.habit_id = monthly_goal_record.habit_id
            AND hl.date >= monthly_goal_record.period_start
            AND hl.date <= monthly_goal_record.period_end
            AND hl.goal_contribution = true
        ),
        status = CASE 
            WHEN current_value >= target_value THEN 'completed'
            ELSE 'active'
        END,
        updated_at = NOW()
        WHERE id = monthly_goal_record.id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for goal progress updates
CREATE TRIGGER update_goals_on_habit_log
    AFTER INSERT OR UPDATE ON habit_logs
    FOR EACH ROW EXECUTE FUNCTION update_goal_progress();