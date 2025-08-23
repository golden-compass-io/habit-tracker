-- Add habit templates table for pre-built habit suggestions
CREATE TABLE habit_templates (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    frequency habit_frequency DEFAULT 'daily',
    target_value INTEGER DEFAULT 1,
    unit VARCHAR(50) DEFAULT 'times',
    difficulty_level INTEGER DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 5),
    popularity_score INTEGER DEFAULT 0,
    tags TEXT[], -- Array of tags for filtering
    icon VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert popular habit templates
INSERT INTO habit_templates (category_id, title, description, frequency, target_value, unit, difficulty_level, tags, icon) 
SELECT 
    c.id,
    t.title,
    t.description,
    t.frequency::habit_frequency,
    t.target_value,
    t.unit,
    t.difficulty_level,
    t.tags,
    t.icon
FROM categories c
CROSS JOIN (VALUES
    -- Health & Fitness templates
    ('Health & Fitness', 'Drink Water', 'Stay hydrated throughout the day', 'daily', 8, 'glasses', 1, ARRAY['health', 'hydration', 'wellness'], 'beaker'),
    ('Health & Fitness', 'Morning Exercise', 'Start your day with physical activity', 'daily', 30, 'minutes', 3, ARRAY['fitness', 'morning', 'energy'], 'lightning-bolt'),
    ('Health & Fitness', '10,000 Steps', 'Walk at least 10,000 steps daily', 'daily', 10000, 'steps', 2, ARRAY['walking', 'cardio', 'health'], 'footprints'),
    ('Health & Fitness', 'Meal Prep', 'Prepare healthy meals in advance', 'weekly', 1, 'session', 2, ARRAY['nutrition', 'planning', 'healthy-eating'], 'utensils'),
    
    -- Learning templates
    ('Learning', 'Read Daily', 'Read for personal growth and knowledge', 'daily', 20, 'minutes', 2, ARRAY['reading', 'knowledge', 'growth'], 'book-open'),
    ('Learning', 'Language Practice', 'Practice a foreign language', 'daily', 15, 'minutes', 3, ARRAY['language', 'practice', 'communication'], 'globe'),
    ('Learning', 'Online Course', 'Complete online course modules', 'daily', 1, 'lesson', 2, ARRAY['education', 'skills', 'development'], 'academic-cap'),
    ('Learning', 'Listen to Podcasts', 'Learn from educational podcasts', 'daily', 1, 'episode', 1, ARRAY['podcasts', 'learning', 'audio'], 'volume-up'),
    
    -- Productivity templates
    ('Productivity', 'Plan Tomorrow', 'Plan the next day before bed', 'daily', 1, 'session', 1, ARRAY['planning', 'organization', 'productivity'], 'calendar'),
    ('Productivity', 'Email Zero', 'Clear your email inbox', 'daily', 1, 'session', 2, ARRAY['email', 'organization', 'communication'], 'mail'),
    ('Productivity', 'Deep Work Block', 'Focus on important tasks without distractions', 'daily', 2, 'hours', 4, ARRAY['focus', 'deep-work', 'productivity'], 'clock'),
    ('Productivity', 'Weekly Review', 'Review and plan your week', 'weekly', 1, 'session', 2, ARRAY['review', 'planning', 'reflection'], 'clipboard-list'),
    
    -- Mindfulness templates
    ('Mindfulness', 'Daily Meditation', 'Practice mindfulness meditation', 'daily', 10, 'minutes', 2, ARRAY['meditation', 'mindfulness', 'peace'], 'lotus'),
    ('Mindfulness', 'Gratitude Journal', 'Write down things you''re grateful for', 'daily', 3, 'items', 1, ARRAY['gratitude', 'journaling', 'positivity'], 'heart'),
    ('Mindfulness', 'Deep Breathing', 'Practice breathing exercises', 'daily', 5, 'minutes', 1, ARRAY['breathing', 'relaxation', 'stress-relief'], 'wind'),
    ('Mindfulness', 'Digital Detox', 'Take a break from screens', 'daily', 1, 'hour', 3, ARRAY['digital-detox', 'screen-time', 'mindfulness'], 'device-mobile'),
    
    -- Creative templates
    ('Creative', 'Daily Sketching', 'Draw or sketch something every day', 'daily', 15, 'minutes', 2, ARRAY['drawing', 'art', 'creativity'], 'pencil'),
    ('Creative', 'Write in Journal', 'Free writing or journaling', 'daily', 10, 'minutes', 1, ARRAY['writing', 'journaling', 'reflection'], 'pencil-alt'),
    ('Creative', 'Learn Instrument', 'Practice musical instrument', 'daily', 30, 'minutes', 4, ARRAY['music', 'instrument', 'practice'], 'music-note'),
    ('Creative', 'Photography Walk', 'Take creative photos during walks', 'weekly', 1, 'walk', 2, ARRAY['photography', 'walking', 'creativity'], 'camera'),
    
    -- Social templates
    ('Social', 'Call Family/Friends', 'Stay connected with loved ones', 'weekly', 1, 'call', 1, ARRAY['social', 'family', 'relationships'], 'phone'),
    ('Social', 'Acts of Kindness', 'Do something kind for others', 'daily', 1, 'act', 2, ARRAY['kindness', 'giving', 'community'], 'gift'),
    ('Social', 'Network Building', 'Connect with new people professionally', 'weekly', 1, 'connection', 3, ARRAY['networking', 'professional', 'career'], 'users'),
    ('Social', 'Community Service', 'Volunteer or help in your community', 'weekly', 2, 'hours', 3, ARRAY['volunteering', 'service', 'community'], 'heart')
) AS t(category_name, title, description, frequency, target_value, unit, difficulty_level, tags, icon)
WHERE c.name = t.category_name;

-- Create index for better performance
CREATE INDEX idx_habit_templates_category_id ON habit_templates(category_id);
CREATE INDEX idx_habit_templates_difficulty ON habit_templates(difficulty_level);
CREATE INDEX idx_habit_templates_tags ON habit_templates USING GIN(tags);

-- Allow all authenticated users to read habit templates
ALTER TABLE habit_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view habit templates" ON habit_templates FOR SELECT TO authenticated USING (true);