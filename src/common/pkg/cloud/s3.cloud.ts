import {DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client} from "@aws-sdk/client-s3";
import {ICloudProvider} from "./cloud.interface";

interface S3Config {
    region: string,
    bucket: string,
    accessKey: string,
    secretKey: string
}

export class S3CloudProvider implements ICloudProvider {
    private client: S3Client;
    private readonly bucket: string;

    constructor(config: S3Config) {
        this.client = new S3Client({
            region: config.region,
            credentials: {
                accessKeyId: config.accessKey,
                secretAccessKey: config.secretKey,
            }
        });
        this.bucket = config.bucket;
    }


    async deleteFile(key: string): Promise<void> {
        await this.client.send(new DeleteObjectCommand({Bucket: this.bucket, Key: key}));
    }

    async getFile(key: string): Promise<Buffer> {
        const result = await this.client.send(
            new GetObjectCommand({ Bucket: this.bucket, Key: key })
        );

        if (!result.Body) {
            throw new Error(`Empty response body for key: ${key}`);
        }

        const byteArray = await result.Body.transformToByteArray();
        return Buffer.from(byteArray);
    }

    async uploadFile(file: Express.Multer.File, path: string): Promise<string> {
        const command =new PutObjectCommand({
            Bucket: this.bucket,
            Key: `${path}/${new Date().toISOString()}${file.originalname}`,
            Body: file.buffer ?? file,
            ContentType: file.mimetype,
        });
        await this.client.send(command)
        return command.input.Key as string;
    }
}