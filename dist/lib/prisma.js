import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
// import { PrismaClient } from "../../generated/prisma/client";
const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({
    adapter,
    transactionOptions: {
        maxWait: 15_000,
        timeout: 15_000,
    },
});
export { prisma };
//# sourceMappingURL=prisma.js.map