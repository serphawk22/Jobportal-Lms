import { PrismaClient, Role, Level, Status } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 12);

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: "programming" },
      update: {},
      create: { name: "Programming", slug: "programming" },
    }),
    prisma.category.upsert({
      where: { slug: "design" },
      update: {},
      create: { name: "Design", slug: "design",  },
    }),
    prisma.category.upsert({
      where: { slug: "business" },
      update: {},
      create: { name: "Business", slug: "business",  },
    }),
    prisma.category.upsert({
      where: { slug: "music" },
      update: {},
      create: { name: "Music", slug: "music" },
    }),
    prisma.category.upsert({
      where: { slug: "data-science" },
      update: {},
      create: { name: "Data Science", slug: "data-science" },
    }),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  const instructors = await Promise.all([
    prisma.user.upsert({
      where: { email: "john@example.com" },
      update: {},
      create: {
        name: "John Smith",
        email: "john@example.com",
        password: hashedPassword,
        role: Role.INSTRUCTOR,
        bio: "Senior software engineer with 10+ years of experience.",
      },
    }),
    prisma.user.upsert({
      where: { email: "sarah@example.com" },
      update: {},
      create: {
        name: "Sarah Chen",
        email: "sarah@example.com",
        password: hashedPassword,
        role: Role.INSTRUCTOR,
        bio: "UX designer and design educator. Previously at Google.",
      },
    }),
    prisma.user.upsert({
      where: { email: "mike@example.com" },
      update: {},
      create: {
        name: "Mike Johnson",
        email: "mike@example.com",
        password: hashedPassword,
        role: Role.INSTRUCTOR,
        bio: "Data scientist and ML engineer. PhD from Stanford.",
      },
    }),
  ]);

  const coursesData = [
    {
      title: "Complete React Masterclass",
      slug: "complete-react-masterclass",
      description: "Learn React from scratch. Build modern web applications with hooks, context, and advanced patterns.",
      price: 49.99,
      level: Level.BEGINNER,
      status: Status.PUBLISHED,
      instructorId: instructors[0].id,
      categoryId: categories[0].id,
      sections: [
        { title: "React Fundamentals", order: 1, lessons: [
          { title: "Introduction to React", duration: 900, isFree: true, order: 1 },
          { title: "JSX and Components", duration: 1200, order: 2 },
          { title: "State and Props", duration: 1500, order: 3 },
        ]},
        { title: "Hooks Deep Dive", order: 2, lessons: [
          { title: "useState and useEffect", duration: 1800, order: 1 },
          { title: "Custom Hooks", duration: 1200, order: 2 },
        ]},
      ],
    },
    {
      title: "Modern CSS & Tailwind",
      slug: "modern-css-tailwind",
      description: "Master modern CSS with Tailwind CSS. Build beautiful responsive designs.",
      price: 39.99,
      level: Level.BEGINNER,
      status: Status.PUBLISHED,
      instructorId: instructors[0].id,
      categoryId: categories[0].id,
      sections: [
        { title: "CSS Fundamentals", order: 1, lessons: [
          { title: "Selectors and Specificity", duration: 600, isFree: true, order: 1 },
          { title: "Flexbox Layout", duration: 1200, order: 2 },
          { title: "CSS Grid", duration: 1500, order: 3 },
        ]},
        { title: "Tailwind CSS", order: 2, lessons: [
          { title: "Utility Classes", duration: 900, order: 1 },
          { title: "Responsive Design", duration: 1100, order: 2 },
        ]},
      ],
    },
    {
      title: "UI/UX Design Principles",
      slug: "ui-ux-design-principles",
      description: "Learn the fundamentals of user interface and user experience design.",
      price: 44.99,
      level: Level.BEGINNER,
      status: Status.PUBLISHED,
      instructorId: instructors[1].id,
      categoryId: categories[1].id,
      sections: [
        { title: "Design Fundamentals", order: 1, lessons: [
          { title: "Color Theory", duration: 800, isFree: true, order: 1 },
          { title: "Typography", duration: 1000, order: 2 },
          { title: "Layout Principles", duration: 1200, order: 3 },
        ]},
        { title: "UX Research", order: 2, lessons: [
          { title: "User Research Methods", duration: 1500, order: 1 },
          { title: "Wireframing", duration: 900, order: 2 },
        ]},
      ],
    },
    {
      title: "Figma Mastery",
      slug: "figma-mastery",
      description: "Become a Figma expert. Learn everything from basic shapes to advanced prototypes.",
      price: 34.99,
      level: Level.INTERMEDIATE,
      status: Status.PUBLISHED,
      instructorId: instructors[1].id,
      categoryId: categories[1].id,
      sections: [
        { title: "Getting Started", order: 1, lessons: [
          { title: "Figma Interface", duration: 600, isFree: true, order: 1 },
          { title: "Shapes and Vectors", duration: 900, order: 2 },
        ]},
        { title: "Advanced Features", order: 2, lessons: [
          { title: "Components and Variants", duration: 1200, order: 1 },
          { title: "Auto Layout", duration: 800, order: 2 },
          { title: "Prototyping", duration: 1000, order: 3 },
        ]},
      ],
    },
    {
      title: "Business Strategy 101",
      slug: "business-strategy-101",
      description: "Learn strategic thinking and business planning for entrepreneurs and managers.",
      price: 59.99,
      level: Level.BEGINNER,
      status: Status.PUBLISHED,
      instructorId: instructors[0].id,
      categoryId: categories[2].id,
      sections: [
        { title: "Strategy Foundations", order: 1, lessons: [
          { title: "What is Strategy", duration: 700, isFree: true, order: 1 },
          { title: "Market Analysis", duration: 1100, order: 2 },
          { title: "Competitive Advantage", duration: 900, order: 3 },
        ]},
        { title: "Execution", order: 2, lessons: [
          { title: "Strategic Planning", duration: 1300, order: 1 },
          { title: "Measuring Success", duration: 800, order: 2 },
        ]},
      ],
    },
    {
      title: "Digital Marketing Fundamentals",
      slug: "digital-marketing-fundamentals",
      description: "Master digital marketing strategies including SEO, social media, and email marketing.",
      price: 29.99,
      level: Level.BEGINNER,
      status: Status.PUBLISHED,
      instructorId: instructors[1].id,
      categoryId: categories[2].id,
      sections: [
        { title: "Marketing Basics", order: 1, lessons: [
          { title: "Digital Marketing Overview", duration: 600, isFree: true, order: 1 },
          { title: "Content Marketing", duration: 1000, order: 2 },
        ]},
        { title: "Channels", order: 2, lessons: [
          { title: "SEO Fundamentals", duration: 1200, order: 1 },
          { title: "Social Media Marketing", duration: 900, order: 2 },
          { title: "Email Marketing", duration: 800, order: 3 },
        ]},
      ],
    },
    {
      title: "Python for Data Science",
      slug: "python-for-data-science",
      description: "Learn Python programming for data analysis, visualization, and machine learning.",
      price: 54.99,
      level: Level.BEGINNER,
      status: Status.PUBLISHED,
      instructorId: instructors[2].id,
      categoryId: categories[4].id,
      sections: [
        { title: "Python Basics", order: 1, lessons: [
          { title: "Variables and Data Types", duration: 600, isFree: true, order: 1 },
          { title: "Control Flow", duration: 900, order: 2 },
          { title: "Functions", duration: 800, order: 3 },
        ]},
        { title: "Data Analysis", order: 2, lessons: [
          { title: "NumPy Basics", duration: 1100, order: 1 },
          { title: "Pandas for Data Analysis", duration: 1500, order: 2 },
        ]},
        { title: "Machine Learning", order: 3, lessons: [
          { title: "ML Fundamentals", duration: 1400, order: 1 },
          { title: "Supervised Learning", duration: 1600, order: 2 },
        ]},
      ],
    },
    {
      title: "Machine Learning A-Z",
      slug: "machine-learning-a-z",
      description: "Comprehensive ML course covering supervised, unsupervised learning, and deep learning.",
      price: 69.99,
      level: Level.INTERMEDIATE,
      status: Status.PUBLISHED,
      instructorId: instructors[2].id,
      categoryId: categories[4].id,
      sections: [
        { title: "ML Foundations", order: 1, lessons: [
          { title: "Introduction to ML", duration: 800, isFree: true, order: 1 },
          { title: "Data Preprocessing", duration: 1200, order: 2 },
        ]},
        { title: "Algorithms", order: 2, lessons: [
          { title: "Linear Regression", duration: 1500, order: 1 },
          { title: "Decision Trees", duration: 1100, order: 2 },
          { title: "Neural Networks", duration: 1800, order: 3 },
        ]},
      ],
    },
    {
      title: "Music Production for Beginners",
      slug: "music-production-beginners",
      description: "Start producing music from scratch. Learn DAW basics, beat making, and mixing.",
      price: 24.99,
      level: Level.BEGINNER,
      status: Status.PUBLISHED,
      instructorId: instructors[2].id,
      categoryId: categories[3].id,
      sections: [
        { title: "Getting Started", order: 1, lessons: [
          { title: "Setting Up Your DAW", duration: 600, isFree: true, order: 1 },
          { title: "Basic Terminology", duration: 400, order: 2 },
        ]},
        { title: "Production", order: 2, lessons: [
          { title: "Beat Making", duration: 1200, order: 1 },
          { title: "Melody Writing", duration: 900, order: 2 },
        ]},
      ],
    },
    {
      title: "Advanced TypeScript Patterns",
      slug: "advanced-typescript-patterns",
      description: "Deep dive into TypeScript generics, utility types, and advanced design patterns.",
      price: 44.99,
      level: Level.ADVANCED,
      status: Status.PUBLISHED,
      instructorId: instructors[0].id,
      categoryId: categories[0].id,
      sections: [
        { title: "Type System Deep Dive", order: 1, lessons: [
          { title: "Generics and Constraints", duration: 1200, isFree: true, order: 1 },
          { title: "Conditional Types", duration: 1500, order: 2 },
        ]},
        { title: "Real-World Patterns", order: 2, lessons: [
          { title: "Builder Pattern", duration: 1000, order: 1 },
          { title: "Discriminated Unions", duration: 800, order: 2 },
        ]},
      ],
    },
  ];

  for (const courseData of coursesData) {
    const { sections, ...info } = courseData;

    const course = await prisma.course.upsert({
      where: { slug: info.slug },
      update: {},
      create: info,
    });

    for (const section of sections) {
      const { lessons, ...sectionInfo } = section;
      const created = await prisma.section.create({
        data: { ...sectionInfo, courseId: course.id },
      });

      for (const lesson of lessons) {
        await prisma.lesson.create({
          data: { ...lesson, sectionId: created.id },
        });
      }
    }
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
