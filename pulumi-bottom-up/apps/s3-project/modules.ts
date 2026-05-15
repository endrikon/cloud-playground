import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";

export class Modules extends pulumi.ComponentResource {
    public bucketArn: pulumi.Output<string>;
    constructor(name: string, opts?: pulumi.ComponentResourceOptions) {
        super("components:index:Modules", name, {}, opts);
        const globalFiles = new aws.s3.BucketV2(`${name}-global_files`, {bucket: "global-files"}, {
            parent: this,
        });

        this.bucketArn = globalFiles.arn;
        this.registerOutputs({
            bucketArn: globalFiles.arn,
        });
    }
}
