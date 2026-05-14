terraform {
  backend "s3" {
    bucket                      = "local-tfstate-bucket"
    key                         = "ec2/terraform.tfstate"
    region                      = "eu-central-1"
    endpoint                    = "http://localhost:4566"
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    force_path_style            = true
  }
}

provider "aws" {
  region                      = "eu-central-1"
  access_key                  = "mock"
  secret_key                  = "mock"
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true

  endpoints {
    ec2 = "http://localhost:4566"
    iam = "http://localhost:4566"
    s3  = "http://localhost:4566"
  }
}

data "terraform_remote_state" "s3_data" {
  backend = "s3"
  config = {
    bucket                      = "local-tfstate-bucket"
    key                         = "s3/terraform.tfstate"
    region                      = "eu-central-1"
    endpoint                    = "http://localhost:4566"
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    force_path_style            = true
  }
}

resource "aws_iam_role" "ec2_role" {
  name = "my-app-ec2-role"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Action = "sts:AssumeRole", Effect = "Allow", Principal = { Service = "amazonaws.com" } }]
  })
}

resource "aws_iam_policy" "s3_read_policy" {
  name = "my-app-s3-read-policy"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = ["s3:GetObject", "s3:ListBucket"]
      Resource = [
        data.terraform_remote_state.s3_data.outputs.bucket_arn,
        "${data.terraform_remote_state.s3_data.outputs.bucket_arn}/*"
      ]
    }]
  })
}

resource "aws_iam_role_policy_attachment" "role_attach" {
  role       = aws_iam_role.ec2_role.name
  policy_arn = aws_iam_policy.s3_read_policy.arn
}

resource "aws_iam_instance_profile" "ec2_profile" {
  name = "my-app-ec2-profile"
  role = aws_iam_role.ec2_role.name
}

resource "aws_instance" "my_app" {
  ami                  = "ami-12345678"
  instance_type        = "t2.micro"
  source_dest_check    = false
  iam_instance_profile = aws_iam_instance_profile.ec2_profile.name
  tags                 = { Name = "my-app" }
}
