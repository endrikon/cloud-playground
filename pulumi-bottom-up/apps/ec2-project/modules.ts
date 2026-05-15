import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";
import * as terraform from "@pulumi/terraform";

export class Modules extends pulumi.ComponentResource {
    constructor(name: string, opts?: pulumi.ComponentResourceOptions) {
        super("components:index:Modules", name, {}, opts);
        const s3Data = terraform.index.RemoteState({
            backend: "s3",
            config: {
                bucket: "local-tfstate-bucket",
                key: "s3/terraform.tfstate",
                region: "eu-central-1",
                endpoint: "http://localhost:4566",
                skipCredentialsValidation: true,
                skipMetadataApiCheck: true,
                skipRegionValidation: true,
                forcePathStyle: true,
            },
        });

        const ec2Role = new aws.iam.Role(`${name}-ec2_role`, {
            name: "my-app-ec2-role",
            assumeRolePolicy: JSON.stringify({
                Version: "2012-10-17",
                Statement: [{
                    Action: "sts:AssumeRole",
                    Effect: "Allow",
                    Principal: {
                        Service: "amazonaws.com",
                    },
                }],
            }),
        }, {
            parent: this,
        });

        const s3ReadPolicy = new aws.iam.Policy(`${name}-s3_read_policy`, {
            name: "my-app-s3-read-policy",
            policy: JSON.stringify({
                Version: "2012-10-17",
                Statement: [{
                    Effect: "Allow",
                    Action: [
                        "s3:GetObject",
                        "s3:ListBucket",
                    ],
                    Resource: [
                        s3Data.outputs.bucketArn,
                        `${s3Data.outputs.bucketArn}/*`,
                    ],
                }],
            }),
        }, {
            parent: this,
        });

        const roleAttach = new aws.iam.RolePolicyAttachment(`${name}-role_attach`, {
            role: ec2Role.name,
            policyArn: s3ReadPolicy.arn,
        }, {
            parent: this,
        });

        const ec2Profile = new aws.iam.InstanceProfile(`${name}-ec2_profile`, {
            name: "my-app-ec2-profile",
            role: ec2Role.name,
        }, {
            parent: this,
        });

        const myApp = new aws.ec2.Instance(`${name}-my_app`, {
            ami: "ami-12345678",
            instanceType: aws.ec2.InstanceType.T2_Micro,
            sourceDestCheck: false,
            iamInstanceProfile: ec2Profile.name,
            tags: {
                Name: "my-app",
            },
        }, {
            parent: this,
        });

        this.registerOutputs();
    }
}
