import * as pulumi from "@pulumi/pulumi";
import { Modules } from "./modules";

const ec2 = new Modules("ec2");
