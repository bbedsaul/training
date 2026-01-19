/**
 * Database Seed Script
 *
 * This script populates the Supabase database with sample training data
 * for development and testing purposes.
 *
 * Usage: pnpm db:seed
 *
 * Prerequisites:
 * - Supabase instance running with schema applied
 * - Environment variables set (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
 * - A test user created in Supabase Auth
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

// Initialize Supabase client with service role key (bypasses RLS)
const supabaseUrl = process.env['SUPABASE_URL'];
const supabaseServiceKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables:');
  console.error('- SUPABASE_URL');
  console.error('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Sample data
const sampleTrainings = [
  {
    title: 'Employee Onboarding Essentials',
    description:
      'A comprehensive training program to help new employees get started with company policies, tools, and culture.',
    status: 'published',
    settings: {
      passingScore: 80,
      allowRetries: true,
      maxRetries: 3,
      showFeedback: true,
    },
    modules: [
      {
        title: 'Welcome to the Team',
        description: 'Introduction to the company and your role',
        order_index: 0,
        stickies: [
          {
            title: 'Company Overview',
            description: 'Learn about our mission, vision, and values',
            order_index: 0,
            tasks: [
              {
                title: 'Welcome Video',
                type: 'video',
                order_index: 0,
                content: {
                  url: 'https://example.com/videos/welcome',
                  platform: 'youtube',
                  duration: 300,
                },
              },
              {
                title: 'Our Mission and Values',
                type: 'document',
                order_index: 1,
                content: {
                  body: '# Our Mission\n\nWe are dedicated to creating innovative solutions...\n\n## Core Values\n\n1. **Integrity** - We do what is right\n2. **Innovation** - We embrace change\n3. **Collaboration** - We work together',
                  format: 'markdown',
                },
              },
            ],
          },
          {
            title: 'Team Structure',
            description: 'Understanding how our teams are organized',
            order_index: 1,
            tasks: [
              {
                title: 'Organization Chart',
                type: 'document',
                order_index: 0,
                content: {
                  body: '# Team Structure\n\n## Leadership\n- CEO\n- CTO\n- COO\n\n## Departments\n- Engineering\n- Product\n- Marketing\n- Sales',
                  format: 'markdown',
                },
              },
            ],
          },
        ],
      },
      {
        title: 'Company Policies',
        description: 'Essential policies and procedures',
        order_index: 1,
        stickies: [
          {
            title: 'HR Policies',
            description: 'Time off, benefits, and workplace guidelines',
            order_index: 0,
            tasks: [
              {
                title: 'Employee Handbook',
                type: 'document',
                order_index: 0,
                content: {
                  body: '# Employee Handbook\n\n## Time Off Policy\n\n- 15 days PTO annually\n- 10 paid holidays\n- Sick leave as needed\n\n## Remote Work\n\nFlexible hybrid policy...',
                  format: 'markdown',
                },
              },
              {
                title: 'Policy Quiz',
                type: 'assessment',
                order_index: 1,
                content: {
                  passing_score: 80,
                  retry_limit: 3,
                  weighted_scoring: false,
                  shuffle_questions: true,
                },
                questions: [
                  {
                    type: 'multiple_choice',
                    prompt: 'How many PTO days do employees receive annually?',
                    options: [
                      { id: 'a', text: '10 days', isCorrect: false },
                      { id: 'b', text: '15 days', isCorrect: true },
                      { id: 'c', text: '20 days', isCorrect: false },
                      { id: 'd', text: 'Unlimited', isCorrect: false },
                    ],
                    correct_answer: 'b',
                    feedback: 'Employees receive 15 days of PTO annually.',
                    points: 10,
                    order_index: 0,
                  },
                  {
                    type: 'true_false',
                    prompt: 'Employees can work remotely under the hybrid policy.',
                    options: [
                      { id: 'true', text: 'True', isCorrect: true },
                      { id: 'false', text: 'False', isCorrect: false },
                    ],
                    correct_answer: 'true',
                    feedback: 'We have a flexible hybrid remote work policy.',
                    points: 10,
                    order_index: 1,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Cybersecurity Awareness Training',
    description:
      'Learn how to protect yourself and the company from cyber threats.',
    status: 'draft',
    settings: {
      passingScore: 90,
      allowRetries: true,
      maxRetries: 2,
      showFeedback: true,
    },
    modules: [
      {
        title: 'Password Security',
        description: 'Best practices for creating and managing passwords',
        order_index: 0,
        stickies: [
          {
            title: 'Creating Strong Passwords',
            description: 'Learn the characteristics of a strong password',
            order_index: 0,
            tasks: [
              {
                title: 'Password Best Practices',
                type: 'document',
                order_index: 0,
                content: {
                  body: '# Password Security\n\n## Strong Password Characteristics\n\n- At least 12 characters\n- Mix of uppercase and lowercase\n- Include numbers and symbols\n- Avoid dictionary words\n\n## Password Managers\n\nWe recommend using a password manager...',
                  format: 'markdown',
                },
              },
            ],
          },
        ],
      },
      {
        title: 'Phishing Awareness',
        description: 'Recognize and report phishing attempts',
        order_index: 1,
        stickies: [
          {
            title: 'Identifying Phishing Emails',
            description: 'Learn the red flags of phishing attempts',
            order_index: 0,
            tasks: [
              {
                title: 'Phishing Examples',
                type: 'document',
                order_index: 0,
                content: {
                  body: '# Phishing Red Flags\n\n1. Urgent or threatening language\n2. Suspicious sender address\n3. Generic greetings\n4. Requests for sensitive information\n5. Suspicious links or attachments',
                  format: 'markdown',
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Customer Service Excellence',
    description:
      'Master the skills needed to provide exceptional customer service.',
    status: 'in_review',
    settings: {
      passingScore: 75,
      allowRetries: true,
      maxRetries: 5,
      showFeedback: true,
    },
    modules: [
      {
        title: 'Communication Skills',
        description: 'Effective communication techniques',
        order_index: 0,
        stickies: [
          {
            title: 'Active Listening',
            description: 'Learn to listen effectively to customer needs',
            order_index: 0,
            tasks: [
              {
                title: 'Listening Techniques',
                type: 'video',
                order_index: 0,
                content: {
                  url: 'https://example.com/videos/active-listening',
                  platform: 'vimeo',
                  duration: 420,
                },
              },
            ],
          },
        ],
      },
    ],
  },
];

interface StickyData {
  title: string;
  description: string;
  order_index: number;
  tasks: TaskData[];
}

interface TaskData {
  title: string;
  type: string;
  order_index: number;
  content: Record<string, unknown>;
  questions?: QuestionData[];
}

interface QuestionData {
  type: string;
  prompt: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  correct_answer: string;
  feedback: string;
  points: number;
  order_index: number;
}

async function getOrCreateTestUser(): Promise<string> {
  // Check if a test user exists
  const { data: existingUsers, error: fetchError } =
    await supabase.auth.admin.listUsers();

  if (fetchError) {
    console.error('Error fetching users:', fetchError);
    throw fetchError;
  }

  // Look for existing test user
  const testUser = existingUsers.users.find((u) =>
    u.email?.includes('test@example.com')
  );

  if (testUser) {
    console.log('Using existing test user:', testUser.id);
    return testUser.id;
  }

  // Create a test user
  const { data: newUser, error: createError } =
    await supabase.auth.admin.createUser({
      email: 'test@example.com',
      password: 'testpassword123',
      email_confirm: true,
    });

  if (createError) {
    console.error('Error creating test user:', createError);
    throw createError;
  }

  console.log('Created test user:', newUser.user.id);

  // Create user profile
  const { error: profileError } = await supabase.from('user_profiles').insert({
    id: newUser.user.id,
    display_name: 'Test User',
    role: 'author',
    preferences: {},
  });

  if (profileError) {
    console.error('Error creating user profile:', profileError);
  }

  return newUser.user.id;
}

async function clearExistingData(): Promise<void> {
  console.log('Clearing existing seed data...');

  // Delete in reverse order of dependencies
  await supabase.from('assessment_questions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('tasks').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('stickies').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('modules').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('trainings').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  console.log('Existing data cleared.');
}

async function seedTrainings(userId: string): Promise<void> {
  console.log('Seeding trainings...');

  for (const training of sampleTrainings) {
    // Insert training
    const { data: trainingData, error: trainingError } = await supabase
      .from('trainings')
      .insert({
        title: training.title,
        description: training.description,
        status: training.status,
        owner_id: userId,
        settings: training.settings,
      })
      .select()
      .single();

    if (trainingError) {
      console.error('Error inserting training:', trainingError);
      continue;
    }

    console.log(`  Created training: ${training.title}`);

    // Insert modules
    for (const module of training.modules) {
      const { data: moduleData, error: moduleError } = await supabase
        .from('modules')
        .insert({
          training_id: trainingData.id,
          title: module.title,
          description: module.description,
          order_index: module.order_index,
        })
        .select()
        .single();

      if (moduleError) {
        console.error('Error inserting module:', moduleError);
        continue;
      }

      console.log(`    Created module: ${module.title}`);

      // Insert stickies
      for (const sticky of module.stickies as StickyData[]) {
        const { data: stickyData, error: stickyError } = await supabase
          .from('stickies')
          .insert({
            module_id: moduleData.id,
            title: sticky.title,
            description: sticky.description,
            order_index: sticky.order_index,
          })
          .select()
          .single();

        if (stickyError) {
          console.error('Error inserting sticky:', stickyError);
          continue;
        }

        console.log(`      Created sticky: ${sticky.title}`);

        // Insert tasks
        for (const task of sticky.tasks as TaskData[]) {
          const { data: taskData, error: taskError } = await supabase
            .from('tasks')
            .insert({
              sticky_id: stickyData.id,
              title: task.title,
              type: task.type,
              content: task.content,
              order_index: task.order_index,
            })
            .select()
            .single();

          if (taskError) {
            console.error('Error inserting task:', taskError);
            continue;
          }

          console.log(`        Created task: ${task.title}`);

          // Insert questions if assessment
          if (task.type === 'assessment' && task.questions) {
            for (const question of task.questions) {
              const { error: questionError } = await supabase
                .from('assessment_questions')
                .insert({
                  task_id: taskData.id,
                  type: question.type,
                  prompt: question.prompt,
                  options: question.options,
                  correct_answer: question.correct_answer,
                  feedback: question.feedback,
                  points: question.points,
                  order_index: question.order_index,
                });

              if (questionError) {
                console.error('Error inserting question:', questionError);
                continue;
              }

              console.log(`          Created question: ${question.prompt.substring(0, 30)}...`);
            }
          }
        }
      }
    }
  }
}

async function main(): Promise<void> {
  console.log('');
  console.log('==========================================');
  console.log('  Training Platform Database Seeder');
  console.log('==========================================');
  console.log('');

  try {
    // Get or create test user
    const userId = await getOrCreateTestUser();

    // Clear existing data
    await clearExistingData();

    // Seed trainings
    await seedTrainings(userId);

    console.log('');
    console.log('==========================================');
    console.log('  Seeding complete!');
    console.log('==========================================');
    console.log('');
    console.log('Test user credentials:');
    console.log('  Email: test@example.com');
    console.log('  Password: testpassword123');
    console.log('');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

main();
