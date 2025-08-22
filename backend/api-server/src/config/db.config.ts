import prisma from "./prisma.js";


export const connectDB = async()=>{
    try {
        await prisma.$connect();
        console.log("Database connected successfully");
    } catch (error) {
        console.log("Error connecting to database");
    }
}
export const disconnectDB = async()=>{
    try {
        await prisma.$disconnect();
    } catch (error) {
        console.error("Error disconnecting from database")
    }
}