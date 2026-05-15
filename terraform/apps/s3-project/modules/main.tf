resource "aws_s3_bucket" "global_files" {
  bucket = "global-files"
}

output "bucket_arn" {
  value = aws_s3_bucket.global_files.arn
}
