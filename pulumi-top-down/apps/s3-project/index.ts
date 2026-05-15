import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";

const global_files = new aws.s3.BucketV2(
  "global_files",
  {
    bucket: "global-files",
    grants: [
      {
        id: "owner-id",
        permissions: ["FULL_CONTROL"],
        type: "CanonicalUser",
      },
    ],
    versionings: [{}],
  },
  {
    protect: true,
  },
);

export const bucketArn = global_files.arn;
