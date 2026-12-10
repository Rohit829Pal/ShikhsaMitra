import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import Course from './models/Course.js';
import Enrollment from './models/Enrollment.js';
import Assignment from './models/Assignment.js';
import Submission from './models/Submission.js';

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([
    Submission.deleteMany({}),
    Assignment.deleteMany({}),
    Enrollment.deleteMany({}),
    Course.deleteMany({}),
    User.deleteMany({}),
  ]);

  const teacher = await User.create({
    name: 'Prof. Ananya Sharma',
    email: 'teacher@shikshamitra.edu',
    password: 'Password123',
    role: 'teacher',
    department: 'Computer Science & Engineering',
    bio: 'Senior educator specializing in Full-Stack Web Architecture, Algorithms, and Applied AI.',
  });

  const teacher2 = await User.create({
    name: 'Dr. Vikram Patel',
    email: 'vikram@shikshamitra.edu',
    password: 'Password123',
    role: 'teacher',
    department: 'Mathematics & Data Science',
    bio: 'Passionate about making linear algebra, probability, and machine learning intuitive.',
  });

  const student1 = await User.create({
    name: 'Aarav Mehta',
    email: 'student@shikshamitra.edu',
    password: 'Password123',
    role: 'student',
    department: 'B.Tech Computer Science',
    bio: 'Undergraduate learner building full-stack web apps and exploring cloud systems.',
  });

  const student2 = await User.create({
    name: 'Priya Nair',
    email: 'priya@shikshamitra.edu',
    password: 'Password123',
    role: 'student',
    department: 'Data Science',
    bio: 'Focused on statistical modeling and modern software engineering.',
  });

  const course1 = await Course.create({
    title: 'Full-Stack MERN Engineering',
    code: 'CS301',
    category: 'Computer Science',
    level: 'Intermediate',
    description:
      'Master MongoDB schema design, Express REST APIs, React component architecture, and JWT-secured authentication flows from scratch.',
    accentTheme: 'violet-blue',
    teacher: teacher._id,
    lessons: [
      {
        title: 'RESTful API Architecture with Express',
        summary: 'Design clean routes, controllers, and centralized error handlers.',
        content:
          'Learn how to separate concerns across routes, controllers, and middleware. Implement status codes, validation, and predictable JSON responses.',
        durationMinutes: 35,
      },
      {
        title: 'MongoDB Modeling & Mongoose Schemas',
        summary: 'Model relational references, indexes, and schema hooks.',
        content:
          'Understand embedding vs referencing in MongoDB, compound indexes for uniqueness, and password hashing pre-save hooks.',
        durationMinutes: 40,
      },
      {
        title: 'JWT Authentication & Role Guards',
        summary: 'Protect routes for students and teachers using signed tokens.',
        content:
          'Implement stateless Bearer token verification and role-based authorization middleware for multi-role education platforms.',
        durationMinutes: 30,
      },
      {
        title: 'React State, Context & Tailwind UI',
        summary: 'Build responsive dashboards with reusable UI primitives.',
        content:
          'Compose protected routes, persistent auth context, and clean card/table layouts using Tailwind CSS.',
        durationMinutes: 45,
      },
    ],
  });

  const course2 = await Course.create({
    title: 'Data Structures & Algorithms',
    code: 'CS204',
    category: 'Computer Science',
    level: 'Beginner',
    description:
      'Build rock-solid problem solving intuition with trees, graphs, dynamic programming, and asymptotic complexity analysis.',
    accentTheme: 'indigo-purple',
    teacher: teacher._id,
    lessons: [
      {
        title: 'Big-O & Space-Time Tradeoffs',
        summary: 'Analyze worst-case and amortized runtime complexity.',
        content:
          'Master asymptotic notation and evaluate algorithm scalability across real-world dataset sizes.',
        durationMinutes: 25,
      },
      {
        title: 'Trees, Tries & Graph Traversals',
        summary: 'BFS, DFS, shortest paths, and hierarchical indexing.',
        content:
          'Explore adjacency lists, level-order traversal, and topological sorting for dependency graphs.',
        durationMinutes: 50,
      },
      {
        title: 'Dynamic Programming Foundations',
        summary: 'Memoization and tabulation patterns for optimization.',
        content:
          'Break down overlapping subproblems into clean state transitions.',
        durationMinutes: 45,
      },
    ],
  });

  const course3 = await Course.create({
    title: 'Applied Probability & Statistics',
    code: 'MA210',
    category: 'Mathematics',
    level: 'Intermediate',
    description:
      'Connect probability distributions, hypothesis testing, and Bayesian inference to real-world engineering decisions.',
    accentTheme: 'royal-blue',
    teacher: teacher2._id,
    lessons: [
      {
        title: 'Random Variables & Expectation',
        summary: 'Discrete and continuous distributions in practice.',
        content:
          'Explore Binomial, Poisson, and Normal distributions with intuitive visual examples.',
        durationMinutes: 30,
      },
      {
        title: 'Bayesian Thinking & Updating',
        summary: 'Prior beliefs, likelihoods, and posterior estimation.',
        content:
          'Apply Bayes theorem to diagnostic testing and spam classification.',
        durationMinutes: 35,
      },
    ],
  });

  await Course.create({
    title: 'Modern UI/UX Systems & Accessibility',
    code: 'DS112',
    category: 'Design',
    level: 'Beginner',
    description:
      'Learn visual hierarchy, accessible color contrast, design tokens, and responsive component systems for web products.',
    accentTheme: 'violet-blue',
    teacher: teacher._id,
    lessons: [
      {
        title: 'Typography, Rhythm & Grids',
        summary: 'Create readable academic and SaaS interfaces.',
        content:
          'Use modular spacing scales, line-height ratios, and balanced whitespace.',
        durationMinutes: 25,
      },
      {
        title: 'Accessible Forms & Navigation',
        summary: 'Keyboard navigation, focus states, and WCAG contrast.',
        content:
          'Design inclusive forms, labels, and status feedback for every learner.',
        durationMinutes: 30,
      },
    ],
  });

  await Enrollment.create({
    student: student1._id,
    course: course1._id,
    completedLessons: [course1.lessons[0]._id, course1.lessons[1]._id],
    progressPercent: 50,
  });

  await Enrollment.create({
    student: student1._id,
    course: course2._id,
    completedLessons: [course2.lessons[0]._id],
    progressPercent: 33,
  });

  await Enrollment.create({
    student: student2._id,
    course: course1._id,
    completedLessons: [course1.lessons[0]._id],
    progressPercent: 25,
  });

  await Enrollment.create({
    student: student2._id,
    course: course3._id,
    completedLessons: [course3.lessons[0]._id, course3.lessons[1]._id],
    progressPercent: 100,
  });

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const assign1 = await Assignment.create({
    course: course1._id,
    teacher: teacher._id,
    title: 'Design a JWT Role-Based Auth Flow',
    description:
      'Write a concise architecture note explaining how access tokens, password hashing, and role middleware protect student and teacher endpoints in ShikshaMitra.',
    dueDate: new Date(now + 5 * dayMs),
    maxScore: 100,
  });

  const assign2 = await Assignment.create({
    course: course1._id,
    teacher: teacher._id,
    title: 'MongoDB Schema Normalization Exercise',
    description:
      'Compare embedding lessons inside Course documents vs referencing Enrollments in a separate collection. Include query performance considerations.',
    dueDate: new Date(now + 10 * dayMs),
    maxScore: 50,
  });

  await Assignment.create({
    course: course2._id,
    teacher: teacher._id,
    title: 'Graph Traversal & Shortest Path Lab',
    description:
      'Explain when to use BFS versus Dijkstra for weighted and unweighted course prerequisite graphs.',
    dueDate: new Date(now + 7 * dayMs),
    maxScore: 100,
  });

  await Submission.create({
    assignment: assign2._id,
    course: course1._id,
    student: student1._id,
    answerText:
      'Embedding lessons directly inside Course keeps single-course reads fast with one query, while separating Enrollment avoids unbounded arrays on popular courses and enforces a unique (student, course) index.',
    status: 'graded',
    score: 46,
    feedback: 'Clear explanation of read patterns and unbounded array avoidance. Well done!',
    gradedAt: new Date(now - dayMs),
  });

  await Submission.create({
    assignment: assign1._id,
    course: course1._id,
    student: student2._id,
    answerText:
      'Passwords are salted and hashed with bcrypt before saving. Login returns a signed JWT containing user ID and role, verified via Bearer middleware on protected routes.',
    status: 'submitted',
  });

  console.log('Seed complete!');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
