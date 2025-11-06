# CPSC 304 Group 43 Project 
## Water Station Management and Campus Location Map

Our proposed application is a campus-wide hydration location platform that allows students and staff to easily locate, use, and request maintenance of water refill stations and drinking fountains. The app integrates an interactive map with two user modes:

- Regular Users (students and/or staff) can quickly find nearby fountains/refill stations, view real-time usage information (e.g., bottles saved) and sustainability metrics, and report issues.

- Technicians can locate the stations, manage maintenance tasks, track service history, and log water quality tests.

The system promotes sustainability, improves accessibility, and streamlines maintenance operations for campus hydration infrastructure.

![ER Diagram](picture/er_diagram.png)

## Notes
* All milestone pdfs are stored in the **/milestone_pdf** directory.
* For timeline and group workload breakdown, please see **group43_timeline.csv** in the **/milestone_pdf** directory.


### Instructions how to start up project!
1. Run locally when in `CPSC304_Node_Project-main` directory `sh ./scripts/mac/db-tunnel.sh` in terminal and leave open after your login (this starts the databse tunneling)
2. Set up two new tabs in terminal (one for backend, one for frontend) 
3. Backend tab cd into `CPSC304_Node_Project-main`
5. Frontend tab cd into `CPSC304_Node_Project-main/frontend`
6. In backend terminal run `node server.js`
7. In frontend terminal tab run `npm run build` (sorta is like Makefile so if there's nothing new no need) followed by `npm run dev` 
8. If anything goes wrong check if you're connecting to the correct port, check if you're in the right directories, verify your personal .env file