# 🎓 School Management System

A comprehensive web-based school management system built for **Shree Gyanodaya Residential Secondary School**. This system provides complete student data management, marks entry, attendance tracking, and automated marksheet generation.

## ✨ Features

### 🔐 Admin Authentication
- Secure admin login system
- Default credentials: `admin` / `admin123`
- Session-based authentication

### 👥 Student Management
- Add, edit, and manage student information
- Class-wise student organization
- Guardian contact details
- Roll number assignment

### 📚 Subject Management
- Add and manage subjects
- Configurable marking schemes
- Full marks and pass marks settings
- Subject codes for easy identification

### 📊 Marks Entry & Management
- Enter marks for individual students
- Subject-wise mark recording
- Automatic GPA calculation
- Exam type categorization

### 📅 Attendance Management
- Daily attendance tracking
- Attendance percentage calculation
- Present/Absent/Late status options
- Academic year-wise records

### 📄 Reports & Marksheets
- Individual student marksheets (PDF)
- Class-wise result sheets
- Student ranking based on performance
- Printable attendance records

### 🏆 Student Ranking
- Automatic position calculation
- Class-wise ranking system
- GPA-based performance evaluation

## 🛠️ Technology Stack

- **Frontend**: Next.js 15 with TypeScript
- **Backend**: Next.js API Routes
- **Database**: SQLite with better-sqlite3
- **UI Framework**: Tailwind CSS + shadcn/ui
- **PDF Generation**: jsPDF + html2canvas
- **Authentication**: Basic Auth with session management

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **npm** (v8.0.0 or higher)
- **Git** (for version control)

## 🚀 Installation & Setup

### 1. Clone the Repository
\`\`\`bash
git clone <repository-url>
cd school-management-system
\`\`\`

### 2. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 3. Install Additional Required Packages
\`\`\`bash
# Core dependencies
npm install better-sqlite3 @types/better-sqlite3 jspdf html2canvas

# UI Components
npm install @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-tabs
npm install @radix-ui/react-table @radix-ui/react-label class-variance-authority
npm install clsx tailwind-merge lucide-react tailwindcss-animate
\`\`\`

### 4. Initialize shadcn/ui Components
\`\`\`bash
# Initialize shadcn/ui
npx shadcn@latest init

# Install required components
npx shadcn@latest add button card input label select table tabs dialog alert
\`\`\`

### 5. Initialize Database
\`\`\`bash
node scripts/init-db.js
\`\`\`

You should see output confirming successful database creation:
\`\`\`
Database initialization completed successfully!
Admin user created: Yes
Created 10 classes and 7 subjects
\`\`\`

### 6. Start Development Server
\`\`\`bash
npm run dev
\`\`\`

### 7. Access the Application
Open your browser and navigate to: `http://localhost:3000`

## 🔑 Default Login Credentials

- **Username**: `admin`
- **Password**: `admin123`

> ⚠️ **Important**: Change the default password after first login for security.

## 📁 Project Structure

\`\`\`
school-management-system/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── auth/login/          # Authentication endpoint
│   │   ├── students/            # Student management API
│   │   ├── subjects/            # Subject management API
│   │   ├── marks/               # Marks management API
│   │   ├── classes/             # Class management API
│   │   └── test/                # Database test endpoint
│   ├── dashboard/               # Main dashboard page
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Login page
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   ├── student-management.tsx   # Student management interface
│   ├── subject-management.tsx   # Subject management interface
│   ├── marks-management.tsx     # Marks entry interface
│   ├── attendance-management.tsx # Attendance tracking
│   └── reports-management.tsx   # Reports and PDF generation
├── lib/                         # Utility libraries
│   ├── database.ts              # Database connection and helpers
│   ├── auth.ts                  # Authentication utilities
│   └── utils.ts                 # General utilities
├── scripts/                     # Database scripts
│   ├── 01-create-tables.sql     # Database schema
│   ├── 02-seed-data.sql         # Initial data
│   └── init-db.js               # Database initialization
├── school.db                    # SQLite database file
├── package.json                 # Dependencies and scripts
├── tailwind.config.ts           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── README.md                    # This file
\`\`\`

## 🗄️ Database Schema

### Tables Overview

1. **admins** - System administrators
2. **classes** - School classes and sections
3. **subjects** - Academic subjects
4. **students** - Student information
5. **marks** - Student marks and grades
6. **attendance** - Daily attendance records

### Key Relationships

- Students belong to Classes
- Marks link Students and Subjects
- Attendance tracks Students by date

## 🎯 Usage Guide

### Adding Students
1. Navigate to **Students** tab
2. Click **Add Student** button
3. Fill in student details including:
   - Roll number
   - Full name
   - Class assignment
   - Guardian information
4. Save the student record

### Managing Subjects
1. Go to **Subjects** tab
2. Add subjects with:
   - Subject name
   - Subject code
   - Full marks (default: 100)
   - Pass marks (default: 32)

### Entering Marks
1. Select **Marks** tab
2. Choose student and subject
3. Enter obtained marks
4. System automatically calculates GPA

### Recording Attendance
1. Access **Attendance** tab
2. Select date and class
3. Mark students as Present/Absent/Late
4. View attendance statistics

### Generating Reports
1. Visit **Reports** tab
2. Generate:
   - Individual marksheets (PDF)
   - Class result sheets
   - Attendance reports
   - Student rankings

## 🔧 Configuration

### Changing Admin Password
1. Access the database directly or create an admin panel
2. Update the `admins` table:
\`\`\`sql
UPDATE admins SET password = 'new_password' WHERE username = 'admin';
\`\`\`

### Adding New Academic Year
Update the academic year in:
- Class creation forms
- Marks entry system
- Attendance tracking

### Customizing Subjects
Modify the `scripts/02-seed-data.sql` file to add your school's subjects before running `init-db.js`.

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Error
\`\`\`bash
# Reinitialize database
rm school.db
node scripts/init-db.js
\`\`\`

#### Missing Dependencies
\`\`\`bash
# Clean install
rm -rf node_modules package-lock.json
npm install
\`\`\`

#### Port Already in Use
\`\`\`bash
# Use different port
npm run dev -- -p 3001
\`\`\`

#### Build Errors
\`\`\`bash
# Clear Next.js cache
rm -rf .next
npm run build
\`\`\`

### Testing Database Connection
Visit `http://localhost:3000/api/test` to verify database connectivity.

## 📊 Performance Considerations

- SQLite is suitable for small to medium schools (up to 1000 students)
- For larger institutions, consider migrating to PostgreSQL or MySQL
- Regular database backups are recommended
- Monitor disk space for PDF storage

## 🔒 Security Notes

- Change default admin credentials immediately
- Implement HTTPS in production
- Regular security updates
- Database backup encryption
- User session timeout configuration

## 🚀 Deployment

### Production Build
\`\`\`bash
npm run build
npm start
\`\`\`

### Environment Variables
Create `.env.local` for production:
\`\`\`env
NODE_ENV=production
DATABASE_URL=path/to/production/database
\`\`\`

### Recommended Hosting
- **Vercel** (recommended for Next.js)
- **Netlify**
- **DigitalOcean**
- **AWS EC2**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For technical support or questions:

- **School**: Shree Gyanodaya Residential Secondary School

## 🔄 Version History

### v1.0.0 (Current)
- ✅ Student management system
- ✅ Subject management
- ✅ Basic authentication
- ✅ Database setup and seeding
- ✅ Responsive UI design

### Planned Features 
- 📊 Advanced reporting
- 📱 Mobile app support
- 🔔 Email notifications
- 📈 Analytics dashboard
- 🎨 Theme customization

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components by [shadcn/ui](https://ui.shadcn.com/)
- Icons by [Lucide](https://lucide.dev/)
- Database by [SQLite](https://sqlite.org/)

---

**Made with ❤️ for Shree Gyanodaya Residential Secondary School**
