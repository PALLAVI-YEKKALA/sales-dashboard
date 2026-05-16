import pandas as pd
import numpy as np

def perform_analysis(filepath):
    print(f"Loading data from {filepath}...")
    df = pd.read_csv(filepath)
    
    print("\n" + "="*50)
    print("--- 1. Data Cleaning (Pandas) ---")
    print("="*50)
    initial_shape = df.shape
    
    # Remove duplicates
    df.drop_duplicates(inplace=True)
    print(f"Removed {initial_shape[0] - df.shape[0]} duplicate rows.")
    
    # Handle missing values
    missing_before = df.isnull().sum().sum()
    df.fillna('Unknown', inplace=True)
    print(f"Filled {missing_before} missing values.")
    
    # Format date columns properly
    df['Order_Date'] = pd.to_datetime(df['Order_Date'])
    print("Converted 'Order_Date' to datetime format.")
    
    print("\n" + "="*50)
    print("--- 2. Sales Performance Analysis (NumPy & Pandas) ---")
    print("="*50)
    
    # Numerical analysis using NumPy
    total_sales = np.sum(df['Total_Sales'])
    total_profit = np.sum(df['Profit'])
    average_order_value = np.mean(df['Total_Sales'])
    max_sales = np.max(df['Total_Sales'])
    
    print(f"Total Sales: ${total_sales:,.2f}")
    print(f"Total Profit: ${total_profit:,.2f}")
    print(f"Average Order Value: ${average_order_value:,.2f}")
    print(f"Max Single Order Sales: ${max_sales:,.2f}")
    
    print("\n" + "="*50)
    print("--- 3. Product & Regional Analysis ---")
    print("="*50)
    
    # Highest Revenue Product
    product_revenue = df.groupby('Product')['Total_Sales'].sum().reset_index()
    top_product = product_revenue.loc[product_revenue['Total_Sales'].idxmax()]
    print(f"Highest Revenue Product: {top_product['Product']} (${top_product['Total_Sales']:,.2f})")
    
    # Best Performing Region
    region_revenue = df.groupby('Region')['Total_Sales'].sum().reset_index()
    best_region = region_revenue.loc[region_revenue['Total_Sales'].idxmax()]
    print(f"Best Performing Region: {best_region['Region']} (${best_region['Total_Sales']:,.2f})")
    
    print("\n" + "="*50)
    print("--- 4. Monthly Trend Analysis ---")
    print("="*50)
    
    # Extract Month/Year for trending
    df['Month'] = df['Order_Date'].dt.to_period('M')
    monthly_sales = df.groupby('Month')['Total_Sales'].sum().reset_index()
    monthly_sales.columns = ['Month', 'Revenue']
    print(monthly_sales.to_string(index=False))

    print("\n" + "="*50)
    print("--- 5. Generate Report ---")
    print("="*50)
    report_file = "sales_summary_report.csv"
    
    # Create a summary DataFrame
    summary_data = {
        'Metric': ['Total Sales', 'Total Profit', 'Average Order Value', 'Highest Revenue Product', 'Best Performing Region'],
        'Value': [
            f"${total_sales:,.2f}", 
            f"${total_profit:,.2f}", 
            f"${average_order_value:,.2f}", 
            top_product['Product'], 
            best_region['Region']
        ]
    }
    summary_df = pd.DataFrame(summary_data)
    summary_df.to_csv(report_file, index=False)
    print(f"Exported summary report to {report_file}")

if __name__ == "__main__":
    try:
        perform_analysis("sales_data.csv")
    except FileNotFoundError:
        print("Error: sales_data.csv not found. Please run data_generator.py first.")
