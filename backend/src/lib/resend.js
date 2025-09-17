import {Resend} from "resend";
import { ENV } from "./env.js";

if(!ENV.RESEND_API_KEY || !ENV.EMAIL_FROM || !ENV.EMAIL_FROM_NAME){
    throw new Error("Please provide RESEND_API_KEY , EMAIL_FROM and EMAIL_FROM_NAME in the environment variables");
}
export const resendClient = new Resend(ENV.RESEND_API_KEY);

export  const sender = {
    email: ENV.EMAIL_FROM,
    name: ENV.EMAIL_FROM_NAME,
} 