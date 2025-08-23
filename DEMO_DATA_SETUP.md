# Demo Data Setup for Habit Tracker

This guide will help you populate your Habit Tracker with realistic demo data to see all features in action.

## Option 1: Use Current Authenticated User (Recommended)

1. **Sign up/Login** to your Habit Tracker application first
2. Go to your **Supabase Dashboard** > SQL Editor
3. Copy and paste the contents of `supabase/demo_data_for_current_user.sql`
4. **Run the query**
5. Refresh your Habit Tracker app

This will create:
- ✅ **18 diverse habits** across all 6 categories
- ✅ **14 days of realistic progress data** with varying completion rates
- ✅ **Some achievements** already earned
- ✅ **Today's partial progress** for demonstration
- ✅ **Mix of active, paused, and archived habits**

## What You'll See

### Habits Created:
**Health & Fitness (4 habits):**
- Drink 8 glasses of water (90% completion rate)
- Exercise for 30 minutes (75% completion rate)  
- Take 10,000 steps (85% completion rate)
- Sleep 8 hours (daily tracking)

**Learning (3 habits):**
- Read for 30 minutes (80% completion rate)
- Practice coding (weekday-focused pattern)
- Learn Spanish (daily practice)

**Productivity (3 habits):**
- Plan the day (morning routine)
- Clear inbox (daily task)
- Weekly review (weekly habit)

**Mindfulness (3 habits):**
- Meditate (60% completion, building habit)
- Gratitude journal (65% completion)
- Deep breathing (paused status example)

**Creative (3 habits):**
- Write in journal (70% completion)
- Take photos (daily creativity)
- Play guitar (archived habit example)

**Social (2 habits):**
- Call family/friends (stay connected)
- Send appreciation message (daily kindness)

### Progress Patterns:
- **Strong streaks** (water, reading)
- **Building habits** (meditation improving over time)
- **Weekday patterns** (coding more on workdays)
- **Missed days** (realistic gaps)
- **Various completion values** (different target achievements)

### Achievements:
- Some beginner achievements already unlocked
- Progress towards streak-based achievements
- Foundation for testing the gamification system

## Viewing the Data

After running the demo script:

1. **Dashboard** - See overview of all habits and today's progress
2. **Habits Page** - Browse all habits by category and status
3. **Progress Page** - View charts and analytics
4. **Achievements Page** - See earned badges and progress

## Customizing Demo Data

You can modify the SQL script to:
- Change completion rates (`random() < 0.9` = 90% completion)
- Adjust time periods (`INTERVAL '14 days'` for different ranges)
- Add more habits or different categories
- Change target values and units

## Cleaning Up

To remove demo data and start fresh:

```sql
-- Run this in Supabase SQL Editor
DELETE FROM habit_logs WHERE user_id = auth.uid();
DELETE FROM habits WHERE user_id = auth.uid();
DELETE FROM user_achievements WHERE user_id = auth.uid();
```

## Troubleshooting

**If the script fails:**
1. Make sure you're logged in to the app first
2. Check that all categories exist (run the initial migration)
3. Verify you have the proper permissions in Supabase

**If habits don't appear:**
1. Refresh the browser page
2. Check the browser console for errors
3. Verify the user ID in the database matches your auth session

---

Enjoy exploring your Habit Tracker with realistic demo data! 🎯