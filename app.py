from flask import Flask, jsonify, render_template
from flask_cors import CORS
import pandas as pd
import numpy as np

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/sales-data', methods=['GET'])
def get_sales_data():
    try:
        df = pd.read_csv("sales_data.csv")
        
        # Data Cleaning
        df.drop_duplicates(inplace=True)
        df.fillna('Unknown', inplace=True)
        df['Order_Date'] = pd.to_datetime(df['Order_Date'])
        
        # Convert USD to INR (Approx Exchange Rate)
        df['Total_Sales'] = df['Total_Sales'] * 83
        df['Profit'] = df['Profit'] * 83
        
        # KPIs
        total_sales = float(np.sum(df['Total_Sales']))
        total_profit = float(np.sum(df['Profit']))
        avg_order_value = float(np.mean(df['Total_Sales']))
        
        # Best Product
        product_revenue = df.groupby('Product')['Total_Sales'].sum().reset_index()
        top_product_row = product_revenue.loc[product_revenue['Total_Sales'].idxmax()]
        top_product = {"name": top_product_row['Product'], "revenue": float(top_product_row['Total_Sales'])}
        
        # Best Region
        region_revenue = df.groupby('Region')['Total_Sales'].sum().reset_index()
        best_region_row = region_revenue.loc[region_revenue['Total_Sales'].idxmax()]
        best_region = {"name": best_region_row['Region'], "revenue": float(best_region_row['Total_Sales'])}
        
        # Monthly Data
        df['Month'] = df['Order_Date'].dt.strftime('%b %Y') # e.g., Jan 2023
        # Group and sort by date proper, not string
        monthly_sales_raw = df.groupby(df['Order_Date'].dt.to_period('M'))['Total_Sales'].sum().reset_index()
        monthly_sales_raw['Month_Str'] = monthly_sales_raw['Order_Date'].dt.strftime('%b %Y')
        
        monthly_trend = {
            "labels": monthly_sales_raw['Month_Str'].tolist(),
            "values": monthly_sales_raw['Total_Sales'].tolist()
        }
        
        # Category Sales (Pie Chart)
        category_revenue = df.groupby('Category')['Total_Sales'].sum().reset_index()
        category_sales = {
            "labels": category_revenue['Category'].tolist(),
            "values": category_revenue['Total_Sales'].tolist()
        }
        
        # Region Sales (Bar Graph)
        region_sales_data = {
            "labels": region_revenue['Region'].tolist(),
            "values": region_revenue['Total_Sales'].tolist()
        }
        
        # Top 5 Products Chart
        top_products_df = product_revenue.sort_values(by='Total_Sales', ascending=False).head(5)
        top_products_data = {
            "labels": top_products_df['Product'].tolist(),
            "values": top_products_df['Total_Sales'].tolist()
        }
        
        # Recent Orders (Top 10 by Date)
        recent_orders = df.sort_values(by='Order_Date', ascending=False).head(10)
        # Convert date back to string for JSON serialization
        recent_orders['Order_Date'] = recent_orders['Order_Date'].dt.strftime('%Y-%m-%d')
        recent_orders_list = recent_orders[['Order_ID', 'Order_Date', 'Product', 'Total_Sales', 'Region']].to_dict(orient='records')
        
        return jsonify({
            "status": "success",
            "kpis": {
                "totalSales": total_sales,
                "totalProfit": total_profit,
                "avgOrderValue": avg_order_value
            },
            "topProduct": top_product,
            "bestRegion": best_region,
            "monthlyTrend": monthly_trend,
            "categorySales": category_sales,
            "regionSales": region_sales_data,
            "topProductsChart": top_products_data,
            "recentOrders": recent_orders_list
        })
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
