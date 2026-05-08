import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { logger } from './logging_adapter';

const secretsPath = path.join(__dirname, '../.secrets.json');

const registerData = {
  email: "yashsinghrawat111@gmail.com",
  name: "yash singh rawat",
  mobileNo: "7023792334",
  githubUsername: "Yash0sys",
  rollNo: "23103213",
  accessCode: "MdprhE"
};

async function main() {
    try {
        logger.info("Starting registration...");
        const res = await axios.post('http://4.224.186.213/evaluation-service/register', registerData);
        logger.info("Registration response status: " + res.status);
        
        // Save the response if it has clientID and clientSecret
        const { clientID, clientSecret } = res.data;
        if (clientID && clientSecret) {
            fs.writeFileSync(secretsPath, JSON.stringify({ clientID, clientSecret }, null, 2));
            logger.info("Saved credentials to .secrets.json");
        } else {
            logger.info("Did not find clientID/clientSecret, saving entire response", res.data);
            fs.writeFileSync(secretsPath, JSON.stringify(res.data, null, 2));
        }
    } catch (err: any) {
        logger.error("Registration failed", err.response?.data || err.message);
    }
}

main();
