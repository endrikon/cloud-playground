import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";

const s3_read_policy = new aws.iam.Policy(
  "s3_read_policy",
  {
    name: "my-app-s3-read-policy",
    policy:
      '{"Statement":[{"Action":["s3:GetObject","s3:ListBucket"],"Effect":"Allow","Resource":["arn:aws:s3:::global-files","arn:aws:s3:::global-files/*"]}],"Version":"2012-10-17"}',
  },
  {
    protect: true,
  },
);
const ec2_role = new aws.iam.Role(
  "ec2_role",
  {
    assumeRolePolicy:
      '{"Statement":[{"Action":"sts:AssumeRole","Effect":"Allow","Principal":{"Service":"amazonaws.com"}}],"Version":"2012-10-17"}',
    managedPolicyArns: [
      "arn:aws:iam::000000000000:policy/my-app-s3-read-policy",
    ],
    name: "my-app-ec2-role",
  },
  {
    protect: true,
  },
);
const role_attach = new aws.iam.RolePolicyAttachment(
  "role_attach",
  {
    policyArn: "arn:aws:iam::000000000000:policy/my-app-s3-read-policy",
    role: "my-app-ec2-role",
  },
  {
    protect: true,
  },
);
const my_app = new aws.ec2.Instance(
  "my_app",
  {
    ami: "ami-12345678",
    availabilityZone: "eu-central-1a",
    creditSpecification: {
      cpuCredits: "standard",
    },
    iamInstanceProfile: "my-app-ec2-profile",
    instanceInitiatedShutdownBehavior: "stop",
    instanceType: aws.ec2.InstanceType.T2_Micro,
    privateIp: "10.0.91.167",
    rootBlockDevice: {
      iops: 3000,
      volumeSize: 8,
      volumeType: "gp3",
    },
    securityGroups: ["default"],
    sourceDestCheck: false,
    subnetId: "subnet-00000001",
    tags: {
      Name: "my-app",
    },
    tenancy: aws.ec2.Tenancy.Default,
    vpcSecurityGroupIds: ["sg-00000001"],
  },
  {
    protect: true,
  },
);
const ec2_profile = new aws.iam.InstanceProfile(
  "ec2_profile",
  {
    name: "my-app-ec2-profile",
    role: "my-app-ec2-role",
  },
  {
    protect: true,
  },
);
