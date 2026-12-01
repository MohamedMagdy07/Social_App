import {S3CloudProvider} from "../../pkg/cloud/s3.cloud";
import {env} from "../config/env";

export const s3CloudProvider = new S3CloudProvider({
    region:env.aws.region,
    bucket:env.aws.bucket,
    accessKey:env.aws.accessKey,
    secretKey:env.aws.secretKey,
})

