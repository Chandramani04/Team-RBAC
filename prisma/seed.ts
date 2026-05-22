import "dotenv/config";
import { PrismaClient, Role } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const dbUrl = `${process.env.DATABASE_URL}`;
if (!dbUrl) {
  throw new Error("No database url found");
}
const adapter = new PrismaPg({ connectionString: dbUrl });

// Initialize the Prisma Client
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("starting database seed");

  // Create teams using Promise.all to resolve multiple insertions
  const teams = await Promise.all([
    prisma.team.create({
      data: {
        name: "Engineering",
        description: "Engineering team description",
        code: "ENG123",
      },
    }),
    prisma.team.create({
      data: {
        name: "Operations",
        description: "Operations team description",
        code: "OPS123",
      },
    }),
    prisma.team.create({
      data: {
        name: "Marketing",
        description: "Marketing team description",
        code: "MKT123",
      },
    }),
  ]);

  // Note: The instructor also copy-pastes dummy users here.
  // You can create them following the same pattern:
  /*
  const users = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Sara',
        email: 'sara@company.com',
        password: 'hashed_password_here', // Remember this expects a hashed password
        role: 'manager',
        teamId: teams[5].id, // Assigning to Operations
      }
    }),
    // ... add more basic users or managers here
  ]);
  */
  const sampleUsers = [
    {
      name: "Sara",
      email: "sara@company.com",
      password: "hashed_password_here", // Remember this expects a hashed password
      role: Role.MANAGER,
      teamId: teams[0].id,
    },
    {
      name: "John",
      email: "john@company.com",
      password: "hashed_password_here", // Remember this expects a hashed password
      role: Role.USER,
      teamId: teams[1].id,
    },
    {
      name: "Jane",
      email: "jane@company.com",
      password: "hashed_password_here", // Remember this expects a hashed password
      role: Role.USER,
      teamId: teams[2].id,
    },
  ];

  const users = await Promise.all(
    sampleUsers.map((user) => prisma.user.create({ data: user })),
  );

  console.log(`Created ${users.length} users`);
}

// Execute the main function with proper error handling and disconnection
main()
  .catch((error) => {
    console.error("seeding failed with", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
