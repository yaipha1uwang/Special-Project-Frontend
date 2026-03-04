import webpush from 'web-push';
import fs from 'fs';

const keys = webpush.generateVAPIDKeys();
console.log("Keys generated:", keys);

let env = fs.readFileSync('.env', 'utf-8');

// Remove corrupted characters (like the UCS-2 null bytes or bad spaces)
env = env.replace(/\0/g, '');

// Strip out the corrupted keys
env = env.replace(/N\s*E\s*X\s*T.*/g, '');
env = env.replace(/V\s*A\s*P\s*I\s*D.*/g, '');
env = env.replace(/NEXT_PUBLIC_VAPID_PUBLIC_KEY.*/g, '');
env = env.replace(/VAPID_PRIVATE_KEY.*/g, '');

// Clean up trailing whitespaces
env = env.trim();

env += `\nNEXT_PUBLIC_VAPID_PUBLIC_KEY="${keys.publicKey}"`;
env += `\nVAPID_PRIVATE_KEY="${keys.privateKey}"\n`;

fs.writeFileSync('.env', env, 'utf-8');
console.log(".env fixed!");
