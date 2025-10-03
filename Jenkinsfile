pipeline {
    agent any

    environment {
        NODE_VERSION = '20'
        BUILD_PATH = "${WORKSPACE}"
        DEPLOY_SERVER = "103.38.50.157"
        DEPLOY_USER = "CylSrv9Mgr"
        DEPLOY_PASS = "Dwu\$CakLy@515W"
        DEPLOY_PATH = "D:/website/EAdmin_Main/eadminAPIUAT/adminambituatapi.cylsys.com"
    }

    stages {
        stage('Checkout Code') {
            steps {
                git branch: 'master', credentialsId: '93566bf7-5a96-4e2b-b816-de87f6a95306', url: 'http://github.cylsys.com/Kirti_Tandulkar/eadmin-backend.git'
            }
        }

        stage('Remove node_modules') {
            steps {
                sh 'rm -rf node_modules'
            }
        }

        stage('Install SSHPass') {
            steps {
                script {
                    def sshpassExists = sh(script: "command -v sshpass", returnStatus: true) == 0
                    if (!sshpassExists) {
                        sh 'apt update && apt install -y sshpass'
                    }
                }
            }
        }

        stage('Deploy to Windows Server') {
            steps {
                script {
                    sh '''
                        export SSHPASS="$DEPLOY_PASS"
                        sshpass -e scp -o StrictHostKeyChecking=no -r "$BUILD_PATH/." "$DEPLOY_USER@$DEPLOY_SERVER:$DEPLOY_PATH"
                    '''
                }
            }
        }
    }

    post {
        success {
            echo '✅ Deployment Successful!'
            emailext(
                subject: "✅ Node.js Deployment Successful",
                body: """
                    Hi Team,

                    The Node.js application has been successfully deployed to:

                    Server: ${DEPLOY_SERVER}
                    Path: ${DEPLOY_PATH}

                    Regards,
                    Jenkins
                """,
                to: "priyanshu.sahu@cylsys.com"
            )
        }
        failure {
            echo '❌ Deployment Failed!'
            emailext(
                subject: "❌ Node.js Deployment Failed",
                body: """
                    Hi Team,

                    Deployment failed. Please check the Jenkins logs for more information.

                    Regards,
                    Jenkins
                """,
                to: "priyanshu.sahu@cylsys.com"
            )
        }
    }
}
