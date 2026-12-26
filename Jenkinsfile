pipeline {
    agent any

    options {
        timestamps()
        timeout(time: 20, unit: 'MINUTES')
    }

    stages {
        stage('Check Java') {
            steps {
                bat '''
                    echo ===== JAVA HOME =====
                    echo %JAVA_HOME%
                    "%JAVA_HOME%\\bin\\java.exe" -version
                '''
            }
        }

        stage('Check Maven') {
            steps {
                bat '''
                    echo ===== MAVEN HOME =====
                    echo %MAVEN_HOME%
                    "%MAVEN_HOME%\\bin\\mvn.cmd" -version
                '''
            }
        }

        stage('Check Docker') {
            steps {
                bat '''
                    echo ===== DOCKER HOME =====
                    echo %DOCKER_HOME%
                    "%DOCKER_HOME%\\docker.exe" --version
                '''
            }
        }

        stage('Check Node.js') {
            steps {
                bat '''
                    echo ===== NODE HOME =====
                    echo %NODE_HOME%
                    "%NODE_HOME%\\node.exe" --version
                    "%NODE_HOME%\\npm.cmd" --version
                '''
            }
        }

        stage('Check Git') {
            steps {
                bat '''
                    echo ===== GIT HOME =====
                    echo %GIT_HOME%
                    "%GIT_HOME%\\git.exe" --version
                '''
            }
        }

        stage('Maven Build') {
            steps {
                bat '''
                    echo ===== BUILD GAMING ANALYTICS =====
                    "%MAVEN_HOME%\\bin\\mvn.cmd" clean package
                '''
            }
        }

        stage('Docker Build') {
            steps {
                bat '''
                    echo ===== BUILD DOCKER IMAGE =====
                    "%DOCKER_HOME%\\docker.exe" build -t gaming-analytics:latest .
                '''
            }
        }

        stage('Trivy Security Gate') {
            steps {
                bat '''
                    echo ===== EXPORT DOCKER IMAGE =====
                    "%DOCKER_HOME%\\docker.exe" save -o gaming-analytics.tar gaming-analytics:latest

                    echo ===== RUN TRIVY SECURITY SCAN =====
                    "%DOCKER_HOME%\\docker.exe" run --rm -v "%CD%:/work" aquasec/trivy:latest image --input /work/gaming-analytics.tar --severity CRITICAL --exit-code 1 --no-progress
                '''
            }
        }
    }

    post {
        success {
            echo 'Environment checks, Maven build, Docker build, and Trivy security scan completed successfully!'
        }
        failure {
            echo 'Pipeline failed. Check Console Output.'
        }
        always {
            echo 'Gaming Analytics pipeline finished.'
        }
    }
}