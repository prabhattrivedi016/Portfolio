-- Sample projects and objectives for the admin user. Edit or replace them with your own.
-- Safe to run again: rows with the same name are skipped.
DECLARE @UserId INT = (SELECT userId FROM dbo.UserMaster WHERE userName = 'admin');

EXEC dbo.usp_SaveWork @WorkId = 0, @Sequence = 1, @IsActive = 1, @UserId = @UserId, @UserName = 'admin', @LiveUrl = N'', @CodeUrl = N'',
    @ProjectName = N'Portfolio Admin Panel',
    @Role = N'Full-stack Developer',
    @Technologies = N'Next.js, ReactJS, TypeScript, Tailwind CSS, SQL Server',
    @Description = N'Admin panel to manage the content of a portfolio website. It has secure login, a menu managed from the database, and pages for skills, education, experience and contacts, each with search, status and custom order.';

EXEC dbo.usp_SaveWork @WorkId = 0, @Sequence = 2, @IsActive = 1, @UserId = @UserId, @UserName = 'admin', @LiveUrl = N'', @CodeUrl = N'',
    @ProjectName = N'Employee Leave Management System',
    @Role = N'Full-stack Developer',
    @Technologies = N'ReactJS, ASP.NET Core Web API, SQL Server',
    @Description = N'Web application where employees apply for leave and managers approve or reject requests. It shows leave balances, a team calendar and monthly reports, with separate access for employees, managers and HR.';

EXEC dbo.usp_SaveWork @WorkId = 0, @Sequence = 3, @IsActive = 1, @UserId = @UserId, @UserName = 'admin', @LiveUrl = N'', @CodeUrl = N'',
    @ProjectName = N'Online Grocery Store',
    @Role = N'Frontend Developer',
    @Technologies = N'ReactJS, REST API, PostgreSQL',
    @Description = N'Shopping website with product search, category filters, cart and order tracking. The pages are responsive and load products in small parts to stay fast on mobile networks.';

EXEC dbo.usp_SaveWork @WorkId = 0, @Sequence = 4, @IsActive = 1, @UserId = @UserId, @UserName = 'admin', @LiveUrl = N'', @CodeUrl = N'',
    @ProjectName = N'Task Tracking Dashboard',
    @Role = N'Full-stack Developer',
    @Technologies = N'ReactJS, ASP.NET Core, PostgreSQL, Git, CI/CD',
    @Description = N'Dashboard for small teams to create tasks, set priorities and follow progress on a board. Every change is built and deployed automatically through a CI/CD pipeline.';

EXEC dbo.usp_SaveObjective @ObjectiveId = 0, @Sequence = 1, @IsActive = 1, @UserId = @UserId, @UserName = 'admin',
    @Title = N'Career Objective',
    @Description = N'To work as a software engineer in a team that values clean code and steady learning, where I can use my ReactJS, ASP.NET Core and SQL skills to build reliable web applications that solve real problems.';

EXEC dbo.usp_SaveObjective @ObjectiveId = 0, @Sequence = 2, @IsActive = 1, @UserId = @UserId, @UserName = 'admin',
    @Title = N'Technical Growth',
    @Description = N'To deepen my knowledge of backend design, database performance and automated deployment, and to apply it in projects that serve a growing number of users.';

EXEC dbo.usp_SaveObjective @ObjectiveId = 0, @Sequence = 3, @IsActive = 1, @UserId = @UserId, @UserName = 'admin',
    @Title = N'Long-term Goal',
    @Description = N'To grow into a technical lead who designs complete solutions, guides junior developers and helps the team deliver quality software on time.';
