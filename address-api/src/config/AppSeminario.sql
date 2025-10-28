create table users(
    id INT AUTO_INCREMENT PRIMARY KEY,
	email VARCHAR(100) NOT NULL,
    password VARCHAR(50) NOT NULL
);

CREATE TABLE favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    address VARCHAR(100) NOT NULL,
    user_id INT,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE security_statistics (
    neighborhood VARCHAR(100) PRIMARY KEY,
    incidents_count INT NOT NULL
);

CREATE TABLE priorities(
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name varchar(100) not null,
    address varchar(100) null,
    subtype varchar(100) null,
    priority_order int not null,
    FOREIGN KEY (user_id) REFERENCES users(id)
)
SELECT * FROM priorities WHERE user_id = 1 AND name = 'Seguridad';


select * from priorities

ALTER TABLE priorities
ADD COLUMN subtype VARCHAR(100) NULL;

LOAD DATA INFILE 'C:\\ProgramData\\MySQL\\MySQL Server 8.0\\Uploads\\resultados_delitos.csv'
INTO TABLE security_statistics 
FIELDS TERMINATED BY ','
LINES TERMINATED BY '\n'
IGNORE 1 ROWS (neighborhood, incidents_count);

select * from security_statistics
use appseminario
SHOW VARIABLES LIKE 'secure_file_priv';
select * from users
insert into users(email, password) values ("test@gmail", 1234)