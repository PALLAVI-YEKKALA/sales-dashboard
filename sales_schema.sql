-- sales_schema.sql
-- Database Schema for Sales Analysis System

CREATE TABLE Sales (
    Order_ID INT PRIMARY KEY,
    Order_Date DATE,
    Customer_Name VARCHAR(255),
    Product VARCHAR(255),
    Category VARCHAR(255),
    Region VARCHAR(255),
    Quantity INT,
    Price FLOAT,
    Total_Sales FLOAT,
    Profit FLOAT
);

-- ==========================================
-- Example Queries from PRD
-- ==========================================

-- Total Sales Revenue
SELECT SUM(Total_Sales) AS Total_Revenue
FROM Sales;

-- Top Selling Products
SELECT Product, SUM(Quantity) AS Total_Quantity
FROM Sales
GROUP BY Product
ORDER BY Total_Quantity DESC;

-- Monthly Sales Analysis
-- Note: MONTH() function is specific to MySQL/SQL Server. In PostgreSQL/SQLite it might be EXTRACT(MONTH FROM Order_Date) or strftime('%m', Order_Date)
SELECT MONTH(Order_Date) AS Month,
       SUM(Total_Sales) AS Revenue
FROM Sales
GROUP BY Month;
