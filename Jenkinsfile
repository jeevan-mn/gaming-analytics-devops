
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'Code pulled automatically from GitHub.'
            }
        }

        stage('Build (Maven)') {
            steps {
                bat 'mvn clean package'
            }
        }

        stage('Docker Build') {
            steps {
                bat 'docker build -t gaming-analytics:%BUILD_NUMBER% -t gaming-analytics:latest .'
            }
        }

        stage('Trivy Security Gate') {
            steps {
                bat '''
                docker run --rm ^
                -v //var/run/docker.sock:/var/run/docker.sock ^
                aquasec/trivy:latest image ^
                --severity CRITICAL ^
                --exit-code 1 ^
                gaming-analytics:%BUILD_NUMBER%
                '''
            }
        }

        stage('Run & Cleanup') {
            steps {
                bat 'docker run --rm gaming-analytics:latest'
                bat 'docker image prune -f'
            }
        }
    }

    post {
        success {
            echo 'Gaming Analytics pipeline completed successfully!'
        }

        failure {
            echo 'Pipeline failed! Check Jenkins Console Output.'
        }

        always {
            echo 'Pipeline execution finished.'
        }
    }
}
