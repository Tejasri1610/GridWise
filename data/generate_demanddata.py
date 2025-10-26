import pandas as pd
import numpy as np
from datetime import datetime

# Start and end dates (2 months)
start_date = datetime(2025, 8, 26)
end_date = datetime(2025, 10, 26)

# Generate hourly timestamps
timestamps = pd.date_range(start=start_date, end=end_date, freq='H')

# Simulate data
np.random.seed(42)
demand = np.random.randint(18000, 25000, size=len(timestamps))
wind = np.random.randint(5000, 10000, size=len(timestamps))
solar = np.random.randint(1000, 5000, size=len(timestamps))

# Create DataFrame
df = pd.DataFrame({
    'Date': timestamps,
    'ENGLAND_WALES_DEMAND': demand,
    'Wind_Generation': wind,
    'Solar_Generation': solar
})

# Save CSV
df.to_csv("demanddata_2months_hourly.csv", index=False)
print("Hourly CSV for 2 months generated: demanddata_2months_hourly.csv")
