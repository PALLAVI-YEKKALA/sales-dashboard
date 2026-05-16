import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random
import os

def generate_mock_data(num_records=1000):
    np.random.seed(42)
    random.seed(42)

    categories = {
        'Electronics': ['Laptop', 'Smartphone', 'Tablet', 'Headphones'],
        'Furniture': ['Desk', 'Chair', 'Bookshelf', 'Sofa'],
        'Office Supplies': ['Pens', 'Paper', 'Stapler', 'Binders']
    }
    
    regions = ['North', 'South', 'East', 'West']
    
    data = []
    start_date = datetime(2023, 1, 1)
    
    for i in range(1, num_records + 1):
        category = random.choice(list(categories.keys()))
        product = random.choice(categories[category])
        region = random.choice(regions)
        
        # Generate random date within a year
        order_date = start_date + timedelta(days=random.randint(0, 365))
        
        quantity = random.randint(1, 10)
        
        # Set base prices based on category
        if category == 'Electronics':
            price = round(random.uniform(50, 1500), 2)
        elif category == 'Furniture':
            price = round(random.uniform(40, 500), 2)
        else:
            price = round(random.uniform(2, 30), 2)
            
        total_sales = round(quantity * price, 2)
        # Profit margin between 5% and 30%
        profit = round(total_sales * random.uniform(0.05, 0.30), 2)
        
        # Sometimes introduce missing values or duplicates to test cleaning
        customer_name = f"Customer_{random.randint(1, 200)}"
        if random.random() < 0.05: # 5% chance of missing customer
            customer_name = np.nan
            
        data.append({
            'Order_ID': i,
            'Order_Date': order_date.strftime('%Y-%m-%d'),
            'Customer_Name': customer_name,
            'Product': product,
            'Category': category,
            'Region': region,
            'Quantity': quantity,
            'Price': price,
            'Total_Sales': total_sales,
            'Profit': profit
        })
        
    df = pd.DataFrame(data)
    
    # Introduce a few duplicates
    df = pd.concat([df, df.sample(n=20, random_state=42)], ignore_index=True)
    
    # Save to CSV
    output_path = 'sales_data.csv'
    df.to_csv(output_path, index=False)
    print(f"Mock data generated and saved to {output_path} with {len(df)} records.")

if __name__ == "__main__":
    generate_mock_data()
