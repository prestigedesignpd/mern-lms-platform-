import { connectDatabase, disconnectDatabase } from "../server/src/config/database";
import { env } from "../server/src/config/env";
import { ROLES } from "../server/src/constants/roles";
import { Category } from "../server/src/models/Category.model";
import { Course } from "../server/src/models/Course.model";
import { Enrollment } from "../server/src/models/Enrollment.model";
import { Lesson } from "../server/src/models/Lesson.model";
import { Progress } from "../server/src/models/Progress.model";
import { Quiz } from "../server/src/models/Quiz.model";
import { Section } from "../server/src/models/Section.model";
import { Settings } from "../server/src/models/Settings.model";
import { User } from "../server/src/models/User.model";
import { logger } from "../server/src/utils/logger";
import { hashPassword } from "../server/src/utils/password";

const SEED_CATEGORIES = [
  {
    name: "Programming",
    slug: "programming",
    description: "Software engineering, web, mobile, and backend development.",
  },
  {
    name: "Design",
    slug: "design",
    description: "UI/UX design, product thinking, and visual systems.",
  },
  {
    name: "Business",
    slug: "business",
    description: "Product management, leadership, and entrepreneurship.",
  },
  {
    name: "Marketing",
    slug: "marketing",
    description: "Digital marketing, SEO, analytics, and growth.",
  },
  {
    name: "Data Science",
    slug: "data-science",
    description: "Python data analysis, SQL, and visualization.",
  },
  {
    name: "Personal Development",
    slug: "personal-development",
    description: "Productivity, communication, and career growth.",
  },
  {
    name: "Cloud & DevOps",
    slug: "cloud-devops",
    description: "Docker, Kubernetes, CI/CD, and cloud architecture.",
  },
  {
    name: "AI & ML",
    slug: "ai-ml",
    description: "Applied machine learning, LLMs, and neural networks.",
  },
];

const DEMO_EMAILS = [
  "admin@lms.local",
  "educator@lms.local",
  "jane.smith@lms.local",
  "student@lms.local",
];

const DEMO_COURSE_SLUGS = [
  "full-stack-typescript-bootcamp",
  "ui-ux-design-fundamentals",
  "data-science-with-python",
];

async function cleanupOldDemoData(): Promise<void> {
  const demoCourses = await Course.find({
    slug: { $in: DEMO_COURSE_SLUGS },
  }).select("_id");
  const demoCourseIds = demoCourses.map((c) => c._id);

  if (demoCourseIds.length > 0) {
    await Promise.all([
      Quiz.deleteMany({ course: { $in: demoCourseIds } }),
      Lesson.deleteMany({ course: { $in: demoCourseIds } }),
      Section.deleteMany({ course: { $in: demoCourseIds } }),
      Enrollment.deleteMany({ course: { $in: demoCourseIds } }),
      Progress.deleteMany({ course: { $in: demoCourseIds } }),
      Course.deleteMany({ _id: { $in: demoCourseIds } }),
    ]);
    logger.info(
      `[SEED] Removed ${demoCourseIds.length} demo sample courses so live data can be added cleanly`
    );
  }

  const demoUserResult = await User.deleteMany({
    email: { $in: DEMO_EMAILS },
  });
  if (demoUserResult.deletedCount > 0) {
    logger.info(
      `[SEED] Removed ${demoUserResult.deletedCount} demo sample user accounts`
    );
  }
}

async function seed(): Promise<void> {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env before running seed."
    );
  }

  await connectDatabase();

  // 1. Clean out previously seeded demo students/educators/courses
  await cleanupOldDemoData();

  // 2. Ensure default Platform Settings
  await Settings.findOneAndUpdate(
    { key: "platform" },
    { $setOnInsert: { key: "platform" } },
    { upsert: true, returnDocument: "after" }
  );
  logger.info("[SEED] Platform settings ensured");

  // 3. Ensure base Categories
  for (const cat of SEED_CATEGORIES) {
    await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        $setOnInsert: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          status: "active",
        },
      },
      { upsert: true, returnDocument: "after" }
    );
  }
  logger.info(`[SEED] Ensured ${SEED_CATEGORIES.length} base categories`);

  // 4. Seed only the Admin account from server/.env
  const adminEmail = env.ADMIN_EMAIL.trim().toLowerCase();
  const passwordHash = await hashPassword(env.ADMIN_PASSWORD);

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    existingAdmin.name = env.ADMIN_NAME;
    existingAdmin.role = ROLES.ADMIN;
    existingAdmin.status = "active";
    existingAdmin.isVerified = true;
    existingAdmin.passwordHash = passwordHash;
    await existingAdmin.save();
    logger.info(`[SEED] Updated admin account: ${adminEmail}`);
  } else {
    await User.create({
      name: env.ADMIN_NAME,
      email: adminEmail,
      passwordHash,
      role: ROLES.ADMIN,
      status: "active",
      isVerified: true,
    });
    logger.info(`[SEED] Created admin account: ${adminEmail}`);
  }

  logger.info("[SEED] Live bootstrap seed complete (Admin + Settings + Categories only)");
}

seed()
  .catch((err) => {
    logger.error({ err }, "[SEED] Seed script failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
