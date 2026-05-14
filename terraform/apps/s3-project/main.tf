terraform {
  backend "s3" {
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

provider "aws" {
  region                      = "eu-central-1"
  access_key                  = "mock"
  secret_key                  = "mock"
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true

  endpoints {
    s3 = "http://localhost:4566"

  }
}

resource "aws_s3_bucket" "global_files" {
  bucket = "global-files"
}

output "bucket_arn" {
  value = aws_s3_bucket.global_files.arn
}
