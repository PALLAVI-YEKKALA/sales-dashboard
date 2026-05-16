# Sales Analysis System

A data analytics project designed to analyze sales data and generate meaningful business insights using **SQL**, **Pandas**, and **NumPy**. This system processes mock sales data, evaluates product performance and regional growth, and generates key reports.

## Features

- **SQL Data Representation**: Schema design and queries for aggregations and analysis.
- **Data Cleaning (Pandas)**: Removing duplicates, handling missing values, and type conversion.
- **Numerical Computations (NumPy)**: Fast aggregation functions.
- **Reporting**: Generates KPI metrics and summary exports.

## Project Structure

- `sales_schema.sql` - Database schema for the Sales dataset and sample analytical queries.
- `data_generator.py` - Script to generate synthetic sales records (`sales_data.csv`).
- `analysis.py` - Core logic for data cleaning, evaluation (revenue, profit, region, etc.), and CSV report generation.
- `sales_data.csv` - The raw sales dataset (generated dynamically).
- `sales_summary_report.csv` - The final output report summarizing KPIs.

## How to Run

1. **Install Dependencies:**
   Make sure you have Python installed, along with `pandas` and `numpy`.
   ```bash
   pip install pandas numpy
   ```

2. **Generate Mock Data:**
   Run the data generator to create the raw dataset:
   ```bash
   python data_generator.py
   ```
   *This creates `sales_data.csv` with about 1000 records including random variations.*

3. **Run the Analysis:**
   Execute the analysis script to process the data and generate the output metrics:
   ```bash
   python analysis.py
   ```
   *This will output metrics to the console and export `sales_summary_report.csv`.*

## Database (SQL) Usage

To implement the database logic:
- Import `sales_schema.sql` into a MySQL or PostgreSQL environment.
- Use an import tool (like MySQL Workbench or DBeaver) to load `sales_data.csv` into the `Sales` table.
- Run the example queries provided in the SQL file.
