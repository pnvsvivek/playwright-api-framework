// ==============================================
// Jenkins Declarative Pipeline — API Test Automation
// ==============================================
// Parameterized pipeline for running API tests across environments.
// Supports smoke and regression test suites.
// Publishes Allure reports.

pipeline {
    agent any

    parameters {
        choice(
            name: 'TEST_ENV',
            choices: ['dev', 'qa', 'uat', 'prod'],
            description: 'Target test environment'
        )
        choice(
            name: 'TEST_SUITE',
            choices: ['all', 'smoke', 'regression'],
            description: 'Test suite to execute'
        )
        string(
            name: 'WORKERS',
            defaultValue: '4',
            description: 'Number of parallel workers'
        )
    }

    environment {
        NODE_VERSION = '18'
        TEST_ENV = "${params.TEST_ENV}"
        WORKERS = "${params.WORKERS}"
        CI = 'true'
    }

    tools {
        nodejs "${NODE_VERSION}"
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        timestamps()
        ansiColor('xterm')
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
                sh 'npx playwright install --with-deps'
            }
        }

        stage('Run Smoke Tests') {
            when {
                expression { params.TEST_SUITE == 'smoke' || params.TEST_SUITE == 'all' }
            }
            steps {
                sh "npx playwright test --project=smoke"
            }
        }

        stage('Run Regression Tests') {
            when {
                expression { params.TEST_SUITE == 'regression' || params.TEST_SUITE == 'all' }
            }
            steps {
                sh "npx playwright test --project=regression"
            }
        }
    }

    post {
        always {
            // Archive Allure results
            allure([
                includeProperties: false,
                jdk: '',
                results: [[path: 'allure-results']]
            ])

            // Archive Playwright HTML report
            publishHTML(target: [
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'playwright-report',
                reportFiles: 'index.html',
                reportName: 'Playwright Report'
            ])

            // Archive logs
            archiveArtifacts(
                artifacts: 'logs/**/*.log',
                allowEmptyArchive: true
            )

            // Clean workspace
            cleanWs()
        }

        failure {
            echo "API Tests FAILED on ${params.TEST_ENV} environment."
        }

        success {
            echo "API Tests PASSED on ${params.TEST_ENV} environment."
        }
    }
}
