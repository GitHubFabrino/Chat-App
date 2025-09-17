
import { resendClient } from "../lib/resend.js";
import { sender } from "../lib/resend.js";
import { createWelcomeEmailTemplate } from "./emailTemplates.js";
export const sendWelcomeEmail = async (email , name, clientURL) => {
   
    const { data , error} = await resendClient.emails.send({
        from: `${sender.name} <${sender.email}>`,
        to: email,
        subject: "Welcome to Messenger",
        html: createWelcomeEmailTemplate(name, clientURL),
    });

    if(error){
        console.error("error sending email", error);
        throw new Error("error sending email");
    }
    console.log("email sent successfully");
}