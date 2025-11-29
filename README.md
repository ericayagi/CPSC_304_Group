# CPSC 304 Group 43 Project 
## Water Station Management and Campus Location Map

Our proposed application is a campus-wide hydration location platform that allows students and staff to easily locate, use, and request maintenance of water refill stations and drinking fountains. The app integrates an interactive map with two user modes:

- Regular Users (students and/or staff) can quickly find nearby fountains/refill stations, view real-time usage information (e.g., bottles saved) and sustainability metrics, and report issues.

- Technicians can locate the stations, manage maintenance tasks, track service history, and log water quality tests.

The system promotes sustainability, improves accessibility, and streamlines maintenance operations for campus hydration infrastructure.

![ER Diagram](picture/er_diagram.png)

## Notes
* All milestone files are stored in the **/milestone_files** directory.
* For timeline and group workload breakdown, please see **group43_timeline.csv** in the **/milestone_files** directory.


### Instructions how to start up project!
1. Open three terminal tabs in VSCode or actual terminal. (rename if you like so you can keep track: db-tunneling, frontend, backend)
2. For the db-tunneling terminal cd into `backend` and run `sh ./scripts/mac/db-tunnel.sh` and leave open after you login (this starts the databse tunneling)
3. Backend tab cd into `backend` and run `npm start` (this runs the server.js node)
4. Frontend tab cd into `frontend` and run `npm run dev`
5. If new dependencies were added don't forget to run `npm install` in each frontend and backend terminal tabs 
6. If anything goes wrong check if you're connecting to the correct port, check if you're in the right directories, verify your personal .env file, check if you have the sql file in your oracle database