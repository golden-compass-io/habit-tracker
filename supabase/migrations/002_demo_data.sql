-- Demo Data for Habit Tracker
-- This script creates comprehensive demo data to showcase all features
-- Run this ONLY in development/demo environments

-- Note: You'll need to replace 'YOUR_USER_ID_HERE' with an actual user UUID from auth.users
-- You can get this by signing up a test user first, then checking the auth.users table

-- For this demo, let's assume we have a demo user
-- In a real scenario, you'd replace this with the actual user ID from your auth system
-- Example: '12345678-1234-5678-9012-123456789012'

-- First, let's create some demo habits for the authenticated user
-- Replace 'YOUR_USER_ID_HERE' with the actual UUID of your test user

DO $$
DECLARE
    demo_user_id UUID;
    health_category_id UUID;
    learning_category_id UUID;
    productivity_category_id UUID;
    mindfulness_category_id UUID;
    creative_category_id UUID;
    social_category_id UUID;
    
    -- Habit IDs
    water_habit_id UUID;
    exercise_habit_id UUID;
    meditation_habit_id UUID;
    reading_habit_id UUID;
    journal_habit_id UUID;
    coding_habit_id UUID;
    walk_habit_id UUID;
    sleep_habit_id UUID;
    gratitude_habit_id UUID;
    clean_habit_id UUID;
BEGIN
    -- Get category IDs
    SELECT id INTO health_category_id FROM categories WHERE name = 'Health & Fitness';
    SELECT id INTO learning_category_id FROM categories WHERE name = 'Learning';
    SELECT id INTO productivity_category_id FROM categories WHERE name = 'Productivity';
    SELECT id INTO mindfulness_category_id FROM categories WHERE name = 'Mindfulness';
    SELECT id INTO creative_category_id FROM categories WHERE name = 'Creative';
    SELECT id INTO social_category_id FROM categories WHERE name = 'Social';
    
    -- For demo purposes, let's create a demo user in the auth.users table
    -- In reality, this would be handled by Supabase Auth
    INSERT INTO auth.users (
        id,
        email,
        email_confirmed_at,
        created_at,
        updated_at
    ) VALUES (
        '00000000-0000-0000-0000-000000000001',
        'demo@habittracker.com',
        NOW(),
        NOW(),
        NOW()
    ) ON CONFLICT (id) DO NOTHING;
    
    demo_user_id := '00000000-0000-0000-0000-000000000001';
    
    -- Create demo habits
    INSERT INTO habits (id, user_id, category_id, title, description, frequency, status, target_value, unit, reminder_time) VALUES
    -- Health & Fitness habits
    (uuid_generate_v4(), demo_user_id, health_category_id, 'Drink 8 glasses of water', 'Stay hydrated throughout the day for better health and energy', 'daily', 'active', 8, 'glasses', '09:00:00'),
    (uuid_generate_v4(), demo_user_id, health_category_id, 'Exercise for 30 minutes', 'Daily workout to maintain fitness and strength', 'daily', 'active', 30, 'minutes', '07:00:00'),
    (uuid_generate_v4(), demo_user_id, health_category_id, 'Take 10,000 steps', 'Walk at least 10,000 steps daily for cardiovascular health', 'daily', 'active', 10000, 'steps', '18:00:00'),
    (uuid_generate_v4(), demo_user_id, health_category_id, 'Sleep 8 hours', 'Get adequate sleep for recovery and mental health', 'daily', 'active', 8, 'hours', '22:00:00'),
    
    -- Learning habits
    (uuid_generate_v4(), demo_user_id, learning_category_id, 'Read for 30 minutes', 'Read books to expand knowledge and improve focus', 'daily', 'active', 30, 'minutes', '20:00:00'),
    (uuid_generate_v4(), demo_user_id, learning_category_id, 'Practice coding', 'Work on coding skills and personal projects', 'daily', 'active', 1, 'hours', '19:00:00'),
    (uuid_generate_v4(), demo_user_id, learning_category_id, 'Learn Spanish', 'Practice Spanish vocabulary and grammar', 'daily', 'active', 15, 'minutes', '12:00:00'),
    
    -- Productivity habits
    (uuid_generate_v4(), demo_user_id, productivity_category_id, 'Plan the day', 'Review and plan daily tasks and priorities', 'daily', 'active', 1, 'times', '08:00:00'),
    (uuid_generate_v4(), demo_user_id, productivity_category_id, 'Clear inbox', 'Process and organize email inbox', 'daily', 'active', 1, 'times', '10:00:00'),
    (uuid_generate_v4(), demo_user_id, productivity_category_id, 'Weekly review', 'Review goals, progress, and plan for next week', 'weekly', 'active', 1, 'times', '17:00:00'),
    
    -- Mindfulness habits
    (uuid_generate_v4(), demo_user_id, mindfulness_category_id, 'Meditate', 'Practice mindfulness meditation for mental clarity', 'daily', 'active', 10, 'minutes', '06:30:00'),
    (uuid_generate_v4(), demo_user_id, mindfulness_category_id, 'Gratitude journal', 'Write down 3 things I''m grateful for', 'daily', 'active', 3, 'items', '21:00:00'),
    (uuid_generate_v4(), demo_user_id, mindfulness_category_id, 'Deep breathing', 'Practice deep breathing exercises', 'daily', 'paused', 5, 'minutes', '14:00:00'),
    
    -- Creative habits
    (uuid_generate_v4(), demo_user_id, creative_category_id, 'Write in journal', 'Reflect on the day and express thoughts creatively', 'daily', 'active', 1, 'pages', '21:30:00'),
    (uuid_generate_v4(), demo_user_id, creative_category_id, 'Take photos', 'Capture interesting moments and practice photography', 'daily', 'active', 5, 'photos', '16:00:00'),
    (uuid_generate_v4(), demo_user_id, creative_category_id, 'Play guitar', 'Practice guitar skills and learn new songs', 'daily', 'archived', 30, 'minutes', '15:00:00'),
    
    -- Social habits  
    (uuid_generate_v4(), demo_user_id, social_category_id, 'Call family/friends', 'Stay connected with loved ones', 'daily', 'active', 1, 'calls', '19:30:00'),
    (uuid_generate_v4(), demo_user_id, social_category_id, 'Send appreciation message', 'Send a thoughtful message to someone', 'daily', 'active', 1, 'messages', '11:00:00');
    
    -- Get some habit IDs for creating logs
    SELECT id INTO water_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Drink 8 glasses of water';
    SELECT id INTO exercise_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Exercise for 30 minutes';
    SELECT id INTO meditation_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Meditate';
    SELECT id INTO reading_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Read for 30 minutes';
    SELECT id INTO journal_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Write in journal';
    SELECT id INTO coding_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Practice coding';
    SELECT id INTO walk_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Take 10,000 steps';
    SELECT id INTO sleep_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Sleep 8 hours';
    SELECT id INTO gratitude_habit_id FROM habits WHERE user_id = demo_user_id AND title = 'Gratitude journal';
    
    -- Create realistic habit logs for the past 30 days
    -- This creates a mix of successful streaks, missed days, and various completion values
    
    -- Water habit - very consistent (90% completion rate)
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        water_habit_id,
        demo_user_id,
        date_series,
        CASE 
            WHEN random() < 0.9 THEN floor(random() * 3 + 6)::integer -- 6-8 glasses most days
            ELSE 0 -- missed days
        END,
        CASE 
            WHEN random() < 0.1 THEN 'Felt more energized today!'
            WHEN random() < 0.05 THEN 'Hard to remember all glasses'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.9; -- 90% completion rate
    
    -- Exercise habit - moderately consistent (70% completion rate)
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        exercise_habit_id,
        demo_user_id,
        date_series,
        CASE 
            WHEN random() < 0.8 THEN floor(random() * 20 + 25)::integer -- 25-45 minutes
            ELSE floor(random() * 15 + 10)::integer -- shorter sessions
        END,
        CASE 
            WHEN random() < 0.1 THEN 'Great workout today!'
            WHEN random() < 0.05 THEN 'Was tired but pushed through'
            WHEN random() < 0.03 THEN 'Only had time for a quick session'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.7; -- 70% completion rate
    
    -- Meditation habit - building up (60% completion rate, improving over time)
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        meditation_habit_id,
        demo_user_id,
        date_series,
        CASE 
            WHEN date_series < CURRENT_DATE - INTERVAL '20 days' THEN floor(random() * 5 + 5)::integer
            WHEN date_series < CURRENT_DATE - INTERVAL '10 days' THEN floor(random() * 8 + 8)::integer
            ELSE floor(random() * 5 + 10)::integer -- Getting better over time
        END,
        CASE 
            WHEN random() < 0.08 THEN 'Feeling more centered'
            WHEN random() < 0.05 THEN 'Mind was busy today'
            WHEN random() < 0.03 THEN 'Fell asleep during meditation'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.6; -- 60% completion rate
    
    -- Reading habit - consistent reader (80% completion rate)
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        reading_habit_id,
        demo_user_id,
        date_series,
        floor(random() * 20 + 25)::integer, -- 25-45 minutes
        CASE 
            WHEN random() < 0.1 THEN 'Really enjoying this book!'
            WHEN random() < 0.05 THEN 'Started a new book today'
            WHEN random() < 0.03 THEN 'Had to re-read this chapter'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.8; -- 80% completion rate
    
    -- Journal habit - evening routine (75% completion rate)
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        journal_habit_id,
        demo_user_id,
        date_series,
        1, -- Always 1 page when done
        CASE 
            WHEN random() < 0.1 THEN 'Had lots to reflect on today'
            WHEN random() < 0.05 THEN 'Quick entry before bed'
            WHEN random() < 0.03 THEN 'Grateful for a good day'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.75; -- 75% completion rate
    
    -- Coding habit - weekday focused (higher completion on weekdays)
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        coding_habit_id,
        demo_user_id,
        date_series,
        floor(random() * 60 + 30)::integer, -- 30-90 minutes
        CASE 
            WHEN random() < 0.1 THEN 'Solved a challenging bug!'
            WHEN random() < 0.08 THEN 'Working on personal project'
            WHEN random() < 0.05 THEN 'Learning a new framework'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE (EXTRACT(dow FROM date_series) BETWEEN 1 AND 5 AND random() < 0.8) -- 80% on weekdays
       OR (EXTRACT(dow FROM date_series) IN (0,6) AND random() < 0.4); -- 40% on weekends
    
    -- Steps habit - varies by day type
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        walk_habit_id,
        demo_user_id,
        date_series,
        CASE 
            WHEN EXTRACT(dow FROM date_series) IN (0,6) THEN floor(random() * 5000 + 8000)::integer -- Weekend walks
            ELSE floor(random() * 3000 + 9000)::integer -- Weekday steps
        END,
        CASE 
            WHEN random() < 0.05 THEN 'Beautiful day for a walk'
            WHEN random() < 0.03 THEN 'Took the stairs instead of elevator'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.85; -- 85% tracking rate
    
    -- Sleep habit - varies but generally good
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        sleep_habit_id,
        demo_user_id,
        date_series,
        CASE 
            WHEN EXTRACT(dow FROM date_series) IN (0,6) THEN floor(random() * 2 + 8)::integer -- 8-9 hours weekends
            ELSE floor(random() * 2 + 7)::integer -- 7-8 hours weekdays
        END,
        CASE 
            WHEN random() < 0.05 THEN 'Slept in this morning'
            WHEN random() < 0.03 THEN 'Had trouble falling asleep'
            ELSE NULL
        END
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.9; -- 90% tracking rate
    
    -- Gratitude habit - evening practice
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        gratitude_habit_id,
        demo_user_id,
        date_series,
        3, -- Always 3 items
        'Health, family, progress on goals'
    FROM generate_series(
        CURRENT_DATE - INTERVAL '30 days', 
        CURRENT_DATE - INTERVAL '1 day', 
        INTERVAL '1 day'
    ) AS date_series
    WHERE random() < 0.65; -- 65% completion rate
    
END $$;

-- Add today's logs for some habits to show current progress
INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
SELECT 
    h.id,
    h.user_id,
    CURRENT_DATE,
    CASE 
        WHEN h.title = 'Drink 8 glasses of water' THEN 5
        WHEN h.title = 'Exercise for 30 minutes' THEN 35
        WHEN h.title = 'Meditate' THEN 12
        WHEN h.title = 'Read for 30 minutes' THEN 25
        ELSE 1
    END,
    'Making progress today!'
FROM habits h
WHERE h.user_id = '00000000-0000-0000-0000-000000000001'
  AND h.title IN ('Drink 8 glasses of water', 'Exercise for 30 minutes', 'Meditate', 'Read for 30 minutes')
  AND random() < 0.7; -- Some habits completed today

-- Create some user achievements based on the demo data
INSERT INTO user_achievements (user_id, achievement_id, earned_at)
SELECT 
    '00000000-0000-0000-0000-000000000001',
    a.id,
    CURRENT_DATE - INTERVAL '5 days'
FROM achievements a
WHERE a.name IN ('First Step', 'Early Bird', 'Week Warrior')
ON CONFLICT DO NOTHING;

RAISE NOTICE 'Demo data created successfully!';
RAISE NOTICE 'Demo user email: demo@habittracker.com';
RAISE NOTICE 'Demo user ID: 00000000-0000-0000-0000-000000000001';
RAISE NOTICE '';
RAISE NOTICE 'Created:';
RAISE NOTICE '- 18 diverse habits across all categories';
RAISE NOTICE '- 30 days of realistic habit logs';
RAISE NOTICE '- Progress data showing streaks and missed days';
RAISE NOTICE '- Some achievements already earned';
RAISE NOTICE '- Today''s partial progress for demo';