import * as pulumi from "@pulumi/pulumi";
import { Modules } from "./modules";

const s3_project = new Modules("s3-project");
export const bucketArn = s3_project.bucketArn;
