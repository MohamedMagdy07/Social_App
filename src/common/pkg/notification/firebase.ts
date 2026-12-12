import {getMessaging} from "firebase-admin/messaging";
import {INotificationProvider} from "./interface";
import {App, cert, initializeApp} from "firebase-admin"

export class FirebaseProvider implements INotificationProvider {

    private readonly client: App;

    constructor(config: any) {
        this.client = initializeApp({
            credential: cert(config)
        })
    }

    async send(to: string, title: string, body: string): Promise<void> {
        const message = {
            token: to,
            notification: {
                title,
                body
            }
        };
        await getMessaging(this.client).send(message)

    }
}

