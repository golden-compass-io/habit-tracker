-- Quick Demo Data - Replace YOUR_USER_ID with your actual user ID
-- You can find your user ID by running: SELECT auth.uid();

-- First, get your user ID by running this:
-- SELECT auth.uid();

-- Then replace 'YOUR_USER_ID_HERE' below with the result and run this script:

DO $$
DECLARE
    my_user_id UUID := 'YOUR_USER_ID_HERE'; -- Replace this!
    health_cat UUID;
    learning_cat UUID;
    productivity_cat UUID;
    water_habit UUID;
    exercise_habit UUID;
    read_habit UUID;
BEGIN
    -- Get category IDs
    SELECT id INTO health_cat FROM categories WHERE name = 'Health & Fitness';
    SELECT id INTO learning_cat FROM categories WHERE name = 'Learning';  
    SELECT id INTO productivity_cat FROM categories WHERE name = 'Productivity';
    
    -- Clean up existing data for this user
    DELETE FROM habit_logs WHERE user_id = my_user_id;
    DELETE FROM habits WHERE user_id = my_user_id;
    
    -- Create 3 simple habits
    INSERT INTO habits (id, user_id, category_id, title, description, frequency, status, target_value, unit, reminder_time) VALUES
    (uuid_generate_v4(), my_user_id, health_cat, 'Drink 8 glasses of water', 'Stay hydrated daily', 'daily', 'active', 8, 'glasses', '09:00:00'),
    (uuid_generate_v4(), my_user_id, health_cat, 'Exercise for 30 minutes', 'Daily workout', 'daily', 'active', 30, 'minutes', '07:00:00'),
    (uuid_generate_v4(), my_user_id, learning_cat, 'Read for 30 minutes', 'Daily reading habit', 'daily', 'active', 30, 'minutes', '20:00:00')
    RETURNING id INTO water_habit;
    
    -- Get the habit IDs
    SELECT id INTO water_habit FROM habits WHERE user_id = my_user_id AND title = 'Drink 8 glasses of water';
    SELECT id INTO exercise_habit FROM habits WHERE user_id = my_user_id AND title = 'Exercise for 30 minutes';
    SELECT id INTO read_habit FROM habits WHERE user_id = my_user_id AND title = 'Read for 30 minutes';
    
    -- Add 10 days of sample data
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes)
    SELECT 
        habit_id,
        my_user_id,
        (CURRENT_DATE - INTERVAL '1 day' * generate_series)::date,
        CASE 
            WHEN habit_id = water_habit THEN 7 + (random() * 2)::integer
            WHEN habit_id = exercise_habit THEN 25 + (random() * 15)::integer
            WHEN habit_id = read_habit THEN 20 + (random() * 20)::integer
            ELSE 1
        END,
        'Demo data'
    FROM (
        SELECT water_habit as habit_id UNION ALL 
        SELECT exercise_habit UNION ALL 
        SELECT read_habit
    ) habits
    CROSS JOIN generate_series(1, 10)
    WHERE random() > 0.2; -- Skip some days randomly
    
    -- Add today's partial progress
    INSERT INTO habit_logs (habit_id, user_id, date, value, notes) VALUES
    (water_habit, my_user_id, CURRENT_DATE, 5, 'Progress so far today'),
    (exercise_habit, my_user_id, CURRENT_DATE, 30, 'Completed workout');
    
    RAISE NOTICE 'Demo data created! Go check your progress page.';
END $$;