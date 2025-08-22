import bcrypt from "bcryptjs";
export const hashPassword = async(password:string)=>{
     try {
        const hashedPassword = await bcrypt.hash(password,10);
        return hashedPassword;
     } catch (error) {
        console.error(`Error hashing password ERROR: ${error}`)
        return null;
     }
}

export const comparePassword = async(password:string,hashedPassword:string)=>{
     try {
        const isPasswordSame = await bcrypt.compare(password,hashedPassword);
        return isPasswordSame;
     } catch (error) {
        console.error(`Error in checking password ERROR:${error}`);
        return false;
     }
}