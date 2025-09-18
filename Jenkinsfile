pipeline {
  agent any
  options {
    disableConcurrentBuilds()
  }
  environment {
    CI = 'true'

    project_name = 'guppy_admin'
    registryCredential = "svc_git_rma"
    repository = "${project_name}_frontend"
    version = get_version()
    datetime = get_datetime()
    deploy_project = "${project_name}_deploy"
    deploy_test_branch = "test"
    deploy_prod_branch = "prod"
  }
  stages {
    stage('Build builder docker image') {
      steps {
        script {
          if (env.BRANCH_NAME =~ /^(develop)$/ ) {
            sh 'cp .env.development .env'
          }
          withCredentials([
            string(
              credentialsId: 'static_httpd_container_base_image_url',
              variable: 'BASE_IMAGE'
            )
          ]) {
            docker.build(repository + "_builder" + ":latest-${env.BRANCH_NAME}", "--target builder --pull --build-arg BASE_IMAGE .")
          }
        }
      }
    }
    stage('Build final docker image') {
      steps {
        script {
          if (env.BRANCH_NAME =~ /^(develop)$/ ) {
            sh 'cp .env.development .env'
          }
          withCredentials([
            string(
              credentialsId: 'static_httpd_container_base_image_url',
              variable: 'BASE_IMAGE'
            )
          ]) {
            dockerImage = docker.build(repository + ":latest-${env.BRANCH_NAME}", "--pull --build-arg BASE_IMAGE .")
          }
        }
      }
    }
    stage('Push docker image to registry') {
      steps {
        script {
          withCredentials([
            string(
              credentialsId: 'rma_docker_repo_registry_url',
              variable: 'PUSH_REGISTRY_HOST'
            )
          ]) {
            docker.withRegistry("https://" + env.PUSH_REGISTRY_HOST, registry_credentials_id) {
              dockerImage.push("$version")
              if (env.BRANCH_NAME =~ /^(main|master)$/ ) {
                dockerImage.push("latest")
                dockerImage.push("$datetime")
              }
              if (env.TAG_NAME) {
                dockerImage.push("${env.TAG_NAME}")
              } else {
                dockerImage.push("latest-${env.BRANCH_NAME}")
              }
            }
            // Cleanup
            sh 'docker image rm "$PUSH_REGISTRY_HOST/$repository:$version"'
            if (env.BRANCH_NAME =~ /^(main|master)$/ ) {
              sh 'docker image rm "$PUSH_REGISTRY_HOST/$repository:latest"'
              sh 'docker image rm "$PUSH_REGISTRY_HOST/$repository:$datetime"'
            }
            if (env.TAG_NAME) {
              sh 'docker image rm "$PUSH_REGISTRY_HOST/$repository:$TAG_NAME"'
            } else {
              sh 'docker image rm "$PUSH_REGISTRY_HOST/$repository:latest-$BRANCH_NAME"'
            }
          }
        }
      }
    }
    stage("Update services") {
      when {
        expression { BRANCH_NAME =~ /^(develop|main|master)$/ }
      }
      steps {
        script {
          if (env.BRANCH_NAME == 'develop') {
            env.deploy_branch = deploy_test_branch
          }
          if (env.BRANCH_NAME =~ /^(main|master)$/ ) {
            env.deploy_branch = deploy_prod_branch
          }
          try {
            build(job: "${deploy_project}/${deploy_branch}", wait: true)
          } catch (Exception e) {
            println("Skipping service update: ${deploy_project}/${deploy_branch} does not exist yet!")
            if (e.getClass().getName() != 'hudson.AbortException') {
              throw e
            }
          }
        }
      }
    }
  }
  post {
    always {
      deleteDir()
    }
  }
}

def get_version() {
  if (env.TAG_NAME) {
    return get_datetime() + "-${env.TAG_NAME}"
  }
  return get_datetime() + "-${env.BRANCH_NAME}"
}

def get_datetime() {
  return sh(script: "date -d @`git log -1 --format=%at` +%Y%m%d%Z%H%M", returnStdout: true).trim()
}
