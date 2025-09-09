import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { useState, useEffect } from 'react'

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const BarChart = ({barchartData}) => {
    const [isSmallScreen, setIsSmallScreen] = useState(false)

    useEffect(() => {
        const handleResize = () => {
            setIsSmallScreen(window.innerWidth < 402) 
        }   

        handleResize() 

        window.addEventListener('resize', handleResize) 
        
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    const months = isSmallScreen ? ['J', 'F', 'MR', 'AP', 'MY', 'JN', 'JL', 'AG', 'S', 'O', 'N', 'D'] : ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

    const data = {
        labels: months,
        datasets: [
            {
                label: 'Monthly Posts',
                data: barchartData,
                backgroundColor: '#0082C8',
                borderWidth: 1,
            },
        ],
    }

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            tooltip: {
                enabled: true,
                callbacks: {
                    title: (tooltipItems) => {
                        const fullMonthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
                        const index = tooltipItems[0].dataIndex 
                        return fullMonthNames[index] 
                    },
                },
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    maxRotation: 0,
                    minRotation: 0,
                    autoSkip: false,
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    display: true,
                },
            },
        },
    }

    return <Bar data={data} options={options} />
}

export default BarChart
