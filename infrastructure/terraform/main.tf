resource "aws_instance" "us-east-1" {
  region = "us-east-1"
  allowed_account_ids = ["<YOUR_AWS_ACCOUNT_ID>"]
}

provider "aws" {
  region = "us-east-1"
  version = ">= 3.19.0"
}

locals {
  name = "elecflow-prod"
  region = "us-east-1"
}

terraform {
  required_version = ">= 1.0"

  provider "aws" {
    region = "us-east-1"
    
    eks_cluster {
      name = "elecflow-cluster"
      version = "1.27"
      
      vpc {
        cidr_blocks = ["10.0.0.0/16"]
        
        tags = {
          Environment = "prod"
          Project = "ElecFlow"
        }
      }
      
      eks_managed_node_group {
        name = "elecflow-nodes"
        
        instance_types = ["t3.xlarge"]
        
        scaling_config {
          desired_size = 3
          max_size = 10
          min_size = 2
        }
        
        remote_access {
          ec2_ssh {
            source_security_group_name = "elecflow-ssh"
          source = "0.0.0.0/0"
          username = "ec2-user"
            public_key_path = "/elecflow-ssh-key.pub"
          s3_storage_class = "private-read-write"
          security_groups = ["elecflow-ssh"]
          private_key = "aws_secrets_manager.ec2_private_key"
          instance_arn = "arn:aws:iam::123456789012:role/UserRole/123456789012"
          instance_profile_name = "DefaultInstanceProfile"
          ssh_public_key = "arn:aws:ec2:public-key/123456789012"
          security_group = ["elecflow-ssh"]
          host = self.hostname
            bastion_host = self.bastion_host
            bastion_user = ec2-user
          bastion_public_ip = self.bastion_public_ip
          bastion_user = ec2-user
          bastion_public_ip = self.bastion_public_ip
        }
      }
      
      rds_cluster {
        cluster_identifier = "elecflow-redis"
        engine = "redis_6.x"
        engine_version = "6.2"
        number_cache_clusters = 1
        node_type = "cache.r6.large"
        replication_factor = 1
        automatic_failover = true
        multi_az = false
        
        snapshot_retention = 14
      }
      
      s3_bucket = "elecflow-files"
        versioning = "Enabled"
        force_destroy = false
      }
    }
    
    route53 {
      hosted_zone_id = "Z1XYZ123456789012"
      records = [
        {
          name = "api"
          type = "A"
          alias = ["elecflow.io"]
          ttl = 300
          records = [
            {
              name = "www"
              type: "A"
              ttl = 60
              set_identifier = "Z1XYZ123456789012"
              alias_target_health_check_enabled = true
              geo_location = "~" {
                routing_policies = {
                  geo_match {
                    country = "US"
                  }
                }
              }
            },
            {
              name = "api"
              type: "CNAME"
              ttl = 300
            },
            {
              name = "api"
              type: "CNAME"
              ttl = 300
            },
            {
              name = "api"
              type: "CNAME"
              ttl = 300
            }
          ]
        }
      }
    }
  }

  output "secrets" {
    sops_kms_kms_key_id = "aws_secretsmanager_secret_id"
  }
}
