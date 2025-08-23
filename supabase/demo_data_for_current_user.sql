-- Demo Data for Current Authenticated User
-- This script creates demo habits and logs for the currently authenticated user
-- Run this in your Supabase SQL editor while logged in as your test user

-- This version is safer as it uses the current user's ID from the auth context
-- No need to manually replace any UUIDs

DO $$
DECLARE
    current_user_id UUID;
    health_category_id UUID;
    learning_category_id UUID;
    productivity_category_id UUID;
    mindfulness_category_id UUID;
    creative_category_id UUID;
    social_category_id UUID;
    
    -- Habit IDs will be generated
    water_habit_id UUID;
    exercise_habit_id UUID;
    meditation_habit_id UUID;
    reading_habit_id UUID;
    journal_habit_id UUID;
    coding_habit_id UUID;
    walk_habit_id UUID;
    sleep_habit_id UUID;
    gratitude_habit_id UUID;
BEGIN
    -- Get the current authenticated user's ID
    current_user_id := auth.uid();
    
    -- If no authenticated user, exit
    IF current_user_id IS NULL THEN
        RAISE EXCEPTION 'No authenticated user found. Please login first.';
    END IF;
    
    -- Get category IDs
    SELECT id INTO health_category_id FROM categories WHERE name = 'Health & Fitness';
    SELECT id INTO learning_category_id FROM categories WHERE name = 'Learning';
    SELECT id INTO productivity_category_id FROM categories WHERE name = 'Productivity';
    SELECT id INTO mindfulness_category_id FROM categories WHERE name = 'Mindfulness';
    SELECT id INTO creative_category_id FROM categories WHERE name = 'Creative';
    SELECT id INTO social_category_id FROM categories WHERE name = 'Social';
    
    RAISE NOTICE 'Creating demo data for user: %', current_user_id;
    
    -- Delete existing demo habits if they exist (for clean re-runs)
    DELETE FROM habit_logs WHERE user_id = current_user_id;
    DELETE FROM habits WHERE user_id = current_user_id;
    DELETE FROM user_achievements WHERE user_id = current_user_id;
    
    -- Create demo habits
    INSERT INTO habits (id, user_id, category_id, title, description, frequency, status, target_value, unit, reminder_time) VALUES
    -- Health & Fitness habits
    (uuid_generate_v4(), current_user_id, health_category_id, 'Drink 8 glasses of water', 'Stay hydrated throughout the day for better health and energy', 'daily', 'active', 8, 'glasses', '09:00:00'),
    (uuid_generate_v4(), current_user_id, health_category_id, 'Exercise for 30 minutes', 'Daily workout to maintain fitness and strength', 'daily', 'active', 30, 'minutes', '07:00:00'),
    (uuid_generate_v4(), current_user_id, health_category_id, 'Take 10,000 steps', 'Walk at least 10,000 steps daily for cardiovascular health', 'daily', 'active', 10000, 'steps', '18:00:00'),
    (uuid_generate_v4(), current_user_id, health_category_id, 'Sleep 8 hours', 'Get adequate sleep for recovery and mental health', 'daily', 'active', 8, 'hours', '22:00:00'),
    
    -- Learning habits
    (uuid_generate_v4(), current_user_id, learning_category_id, 'Read for 30 minutes', 'Read books to expand knowledge and improve focus', 'daily', 'active', 30, 'minutes', '20:00:00'),
    (uuid_generate_v4(), current_user_id, learning_category_id, 'Practice coding', 'Work on coding skills and personal projects', 'daily', 'active', 1, 'hours', '19:00:00'),
    (uuid_generate_v4(), current_user_id, learning_category_id, 'Learn Spanish', 'Practice Spanish vocabulary and grammar', 'daily', 'active', 15, 'minutes', '12:00:00'),
    
    -- Productivity habits
    (uuid_generate_v4(), current_user_id, productivity_category_id, 'Plan the day', 'Review and plan daily tasks and priorities', 'daily', 'active', 1, 'times', '08:00:00'),
    (uuid_generate_v4(), current_user_id, productivity_category_id, 'Clear inbox', 'Process and organize email inbox', 'daily', 'active', 1, 'times', '10:00:00'),
    (uuid_generate_v4(), current_user_id, productivity_category_id, 'Weekly review', 'Review goals, progress, and plan for next week', 'weekly', 'active', 1, 'times', '17:00:00'),
    
    -- Mindfulness habits
    (uuid_generate_v4(), current_user_id, mindfulness_category_id, 'Meditate', 'Practice mindfulness meditation for mental clarity', 'daily', 'active', 10, 'minutes', '06:30:00'),
    (uuid_generate_v4(), current_user_id, mindfulness_category_id, 'Gratitude journal', 'Write down 3 things I''m grateful for', 'daily', 'active', 3, 'items', '21:00:00'),
    (uuid_generate_v4(), current_user_id, mindfulness_category_id, 'Deep breathing', 'Practice deep breathing exercises', 'daily', 'paused', 5, 'minutes', '14:00:00'),
    
    -- Creative habits
    (uuid_generate_v4(), current_user_id, creative_category_id, 'Write in journal', 'Reflect on the day and express thoughts creatively', 'daily', 'active', 1, 'pages', '21:30:00'),
    (uuid_generate_v4(), current_user_id, creative_category_id, 'Take photos', 'Capture interesting moments and practice photography', 'daily', 'active', 5, 'photos', '16:00:00'),
    (uuid_generate_v4(), current_user_id, creative_category_id, 'Play guitar', 'Practice guitar skills and learn new songs', 'daily', 'archived', 30, 'minutes', '15:00:00'),
    
    -- Social habits  
    (uuid_generate_v4(), current_user_id, social_category_id, 'Call family/friends', 'Stay connected with loved ones', 'daily', 'active', 1, 'calls', '19:30:00'),
    (uuid_generate_v4(), current_user_id, social_category_id, 'Send appreciation message', 'Send a thoughtful message to someone', 'daily', 'active', 1, 'messages', '11:00:00');
    
    -- Get some habit IDs for creating logs
    SELECT id INTO water_habit_id FROM habits WHERE user_id = current_user_id AND title = 'Drink 8 glasses of water';
    SELECT id INTO exercise_habit_id FROM habits WHERE user_id = current_user_id AND title = 'Exercise for 30 minutes';
    SELECT id INTO meditation_habit_id FROM habits WHERE user_id = current_user_id AND title = 'Meditate';
    SELECT id INTO reading_habit_id FROM habits WHERE user_id = current_user_id AND title = 'Read for 30 minutes';
    SELECT id INTO journal_habit_id FROM habits WHERE user_id = current_user_id AND title = 'Write in journal';
    SELECT id INTO coding_habit_id FROM habits WHERE user_id = current_user_id AND title = 'Practice coding';
    SELECT id INTO walk_habit_id FROM habits WHERE user_id = current_user_id AND title = 'Take 10,000 steps';
    SELECT id INTO gratitude_habit_id FROM habits WHERE user_id = current_user_id AND title = 'Gratitude journal';
    
    -- Create 14 days of realistic habit logs (2 weeks of data)
    
    -- Water habit - very consistent
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        water_habit_id,
        current_user_id,
        date_series,
        floor(random() * 3 + 6)::integer, -- 6-8 glasses
        CASE 
            WHEN random() < 0.1 THEN 'Felt more energized today!'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '14 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.9; -- 90% completion
    
    -- Exercise habit - good consistency
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        exercise_habit_id,
        current_user_id,
        date_series,
        floor(random() * 20 + 25)::integer, -- 25-45 minutes
        CASE 
            WHEN random() < 0.1 THEN 'Great workout today!'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '14 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.75; -- 75% completion
    
    -- Meditation habit - building the habit
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        meditation_habit_id,
        current_user_id,
        date_series,
        floor(random() * 5 + 8)::integer, -- 8-13 minutes
        CASE 
            WHEN random() < 0.1 THEN 'Feeling more centered'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '14 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.6; -- 60% completion
    
    -- Reading habit - consistent
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        reading_habit_id,
        current_user_id,
        date_series,
        floor(random() * 20 + 25)::integer, -- 25-45 minutes
        CASE 
            WHEN random() < 0.1 THEN 'Really enjoying this book!'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '14 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.8; -- 80% completion
    
    -- Journal habit - evening routine
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        journal_habit_id,
        current_user_id,
        date_series,
        1, -- Always 1 page
        'Daily reflection and thoughts'
    FROM generate_series(
        CURRENT_DATE - INTERVAL '14 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.7; -- 70% completion
    
    -- Coding habit - weekday focused
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        coding_habit_id,
        current_user_id,
        date_series,
        floor(random() * 60 + 30)::integer, -- 30-90 minutes
        CASE 
            WHEN random() < 0.1 THEN 'Working on personal project'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '14 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE (EXTRACT(dow FROM date_series) BETWEEN 1 AND 5 AND random() < 0.8) -- Weekdays
       OR (EXTRACT(dow FROM date_series) IN (0,6) AND random() < 0.3); -- Weekends
    
    -- Steps habit - daily tracking
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        walk_habit_id,
        current_user_id,
        date_series,
        floor(random() * 4000 + 8000)::integer, -- 8000-12000 steps
        NULL
    FROM generate_series(
        CURRENT_DATE - INTERVAL '14 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.85; -- 85% tracking
    
    -- Gratitude habit
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        gratitude_habit_id,
        current_user_id,
        date_series,
        3, -- Always 3 items
        'Family, health, progress'
    FROM generate_series(
        CURRENT_DATE - INTERVAL '14 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.65; -- 65% completion
    
    -- Add some progress for today
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        h.id,
        current_user_id,
        CURRENT_DATE,
        CASE 
            WHEN h.title = 'Drink 8 glasses of water' THEN 4
            WHEN h.title = 'Exercise for 30 minutes' THEN 35
            WHEN h.title = 'Meditate' THEN 12
            ELSE 1
        END,
        'Today''s progress!'
    FROM habits h
    WHERE h.user_id = current_user_id
      AND h.title IN ('Drink 8 glasses of water', 'Exercise for 30 minutes', 'Meditate')
      AND random() < 0.8;
    
    -- Award some achievements
    INSERT INTO user_achievements (user_id, achievement_id, earned_at)
    SELECT 
        current_user_id,
        a.id,
        CURRENT_DATE - INTERVAL '3 days'
    FROM achievements a
    WHERE a.name IN ('First Step', 'Early Bird')
    ON CONFLICT DO NOTHING;
    
    RAISE NOTICE 'Demo data created successfully for user: %', current_user_id;
    RAISE NOTICE 'Created 18 diverse habits with 14 days of realistic progress data';
    RAISE NOTICE 'Includes various completion rates and some achievements';
    RAISE NOTICE 'Visit your habits dashboard to see the demo data!';
    
END $$;