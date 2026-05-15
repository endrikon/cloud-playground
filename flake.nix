{
  description = "Lokale AWS-Umgebung mit flake-parts, devenv und MiniStack";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-parts.url = "github:hercules-ci/flake-parts";
    devenv.url = "github:cachix/devenv";
  };

  outputs = inputs @ {
    self,
    nixpkgs,
    flake-parts,
    ...
  }:
    flake-parts.lib.mkFlake {inherit inputs;} {
      imports = [
        inputs.devenv.flakeModule
      ];

      systems = builtins.attrNames nixpkgs.legacyPackages;
      perSystem = {
        config,
        self',
        inputs',
        pkgs,
        system,
        ...
      }: let
        pkgs = import nixpkgs {
          inherit system;
          config.allowUnfree = true;
        };
      in {
        devenv.shells.default = {
          name = "ministack-environment";

          packages = with pkgs; [
            awscli2

            terraform

            nodejs

            (pulumi.withPackages
              (p: with p; [pulumi-nodejs]))
          ];

          languages.python = {
            enable = true;
            venv = {
              enable = true;
              requirements = ''
                ministack
              '';
            };
          };

          env = {
            AWS_ACCESS_KEY_ID = "test";
            AWS_SECRET_ACCESS_KEY = "test";
            AWS_DEFAULT_REGION = "us-east-1";
            AWS_ENDPOINT_URL = "http://localhost:4566";
          };

          processes = {
            ministack = {
              exec = "ministack";
              restart = {
                on = "on_failure";
                max = 5;
              };
            };
          };

          enterShell = ''
            echo "⚡ MiniStack AWS dev environemnt loaded!"
            echo "Use 'devenv up' to start MiniStack."
            echo "Endpoint: $AWS_ENDPOINT_URL"
          '';
        };
      };
    };
}
