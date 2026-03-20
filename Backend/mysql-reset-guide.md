# How to Reset your MySQL Root Password on Windows

Since you forgot your MySQL root password, you cannot create the database or connect to it from Node.js. 

Follow these steps carefully to reset your MySQL root password using an Administrator command prompt:

### Step 1: Open an Administrator Command Prompt
1. Click the Windows Start Menu.
2. Type **`cmd`**.
3. Right-click on "Command Prompt" and select **"Run as administrator"**. Click **Yes** if prompted by User Account Control.

### Step 2: Stop the MySQL Service
In the Administrator Command Prompt, type this command and press Enter:
```cmd
net stop MySQL80
```
*(You should see a message saying "The MySQL80 service was stopped successfully".)*

### Step 3: Create a Password Reset File
1. Open Notepad (Start Menu > type `Notepad`).
2. Paste the following line exactly as it is, but change `new_password_here` to whatever you want your new password to be:
   ```sql
   ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password_here';
   ```
3. Go to **File > Save As...**
4. Save the file exactly as **`C:\mysql-init.txt`** directly in your C: drive. (Make sure Notepad doesn't save it as `.txt.txt`).

### Step 4: Apply the New Password
Go back to your Administrator Command Prompt and run this exact command to start MySQL with the file you just created:
```cmd
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld" --init-file=C:\mysql-init.txt --console
```
*(Note: If you installed MySQL in a different folder, you will need to change the path inside the quotes. The MySQL server will start up and you will see some logging text.)*

Wait about 10 seconds for the password to be reset. Once it looks like it has stopped printing text, press **`Ctrl + C`** in the command prompt to stop the server process.

### Step 5: Clean Up and Restart
1. In the same command prompt, restart the MySQL service normally:
   ```cmd
   net start MySQL80
   ```
2. Delete the file you created (`C:\mysql-init.txt`) for security.
3. Open your `.env` file in VS Code (`Backend/.env`) and update the `DB_PASSWORD` perfectly to match the new password you set in Step 3!

### Step 6: Create the database
Now that you have your password, open MySQL Workbench.
1. Double click your "Buddy" connection.
2. Enter your new password when asked.
3. Run this query:
   ```sql
   CREATE DATABASE buddy_db;
   ```
4. Finally, start your backend server using `node server.js`
