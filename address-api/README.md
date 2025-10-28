# Introduction

This project is the main backend api to DataZone app. 
It handles everything related to addresses from getting address information from google maps to saving a favorite related to a specific user.

# Getting Started

To get started with Node js please follow the following instructions

Installation
- Download and install Node js from the [official site](https://nodejs.org/en)

# Build and Test

1. Build the project
    - Run `npm install` from the root of the project to install the needed dependencies 
2. Install MySQL server
    - Go to [MySQL download](https://dev.mysql.com/downloads/mysql/) page and pick the appropriate download for your system
3. Create SQL tables
    - Connect to the DB with the client of your choice & run the scripts located in the `config` folder (`AppSeminario.sql` should be run first)
4. Create the .env config file
    - Using `.env-example` as a template, create an `.env` file and replace the values with your configuration (db connection & google api key)
5. Start the API
    - Run `npm start` to start the API. 
6. Test the API
    - Call any api endpoint or use the frontend to test it

# Contribute
To contribute with new code create a new branch, it's related PR and assign it to someone for review. Please remember to link the work item to the PR for a easier tracking.
