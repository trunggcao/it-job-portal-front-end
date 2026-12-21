```mermaid
classDiagram
    direction TB

    %% ===== CORE ENTITIES =====
    class User {
        +Long id
        +String fullName
        +String email
        +String password
        +String profileImageUrl
        +Boolean isActive
        +String activationToken
        +Integer points
        +EUserRole role
        +LocalDateTime createdAt
        +LocalDateTime updatedAt
    }

    class Company {
        +Long id
        +String companyName
        +String website
        +String description
        +String address
        +String logoUrl
        +boolean isDeleted
        +boolean active
        +LocalDateTime createdAt
        +LocalDateTime updatedAt
    }

    class CompanyVerification {
        +Long id
        +Estatus status
        +String taxCode
        +String businessLicenseUrl
        +List~String~ businessLicenseUrls
        +String rejectReason
        +LocalDateTime createdAt
    }

    class Job {
        +Long id
        +String name
        +String location
        +Double salary
        +EJobLevel level
        +EJobStatus status
        +ETypeJob typeJob
        +String description
        +String requirement
        +List~String~ otherSkills
        +LocalDate startDate
        +LocalDate endDate
        +boolean isActive
        +LocalDateTime createdAt
        +LocalDateTime updatedAt
    }

    class Resume {
        +Long id
        +String email
        +String url
        +Estatus status
        +LocalDateTime createdAt
        +LocalDateTime updatedAt
    }

    class CandidateProfile {
        +Long id
        +String title
        +Integer yearsOfExperience
        +Boolean isOpenToWork
        +LocalDateTime createdAt
        +LocalDateTime updatedAt
    }

    class Project {
        +Long id
        +String projectName
        +LocalDate startDate
        +LocalDate endDate
        +String description
        +List~String~ linkProjects
    }

    class Skill {
        +Long id
        +String name
        +LocalDateTime createdAt
        +LocalDateTime updatedAt
    }

    class ProfileUnlock {
        +Long id
        +Long employerId
        +Long profileId
        +LocalDateTime unlockedAt
    }

    class CandidateContact {
        +Long id
        +String subject
        +String message
        +String contactEmail
        +LocalDateTime createdAt
    }

    class Notification {
        +Long id
        +NotificationType type
        +String title
        +String message
        +Long referenceId
        +String referenceType
        +boolean isRead
        +LocalDateTime createdAt
    }

    class PaymentPackage {
        +Long id
        +String name
        +Integer points
        +BigDecimal price
        +Boolean isActive
        +LocalDateTime createdAt
        +LocalDateTime updatedAt
    }

    class PaymentTransaction {
        +Long id
        +String stripeSessionId
        +String packageName
        +Integer pointsAwarded
        +BigDecimal amount
        +String currency
        +Estatus status
        +LocalDateTime createdAt
    }

    class BlogCategory {
        +Long id
        +String categoryName
    }

    class Blog {
        +Long id
        +String title
        +String content
        +String time
        +boolean published
        +String image
    }

    %% ===== RELATIONSHIPS (1-WAY CLEAN FLOW) =====
    User "1" --> "0..1" Company : employer
    User "1" --> "0..1" CandidateProfile : candidateProfile
    User "1" --> "*" Resume : resumes
    User "1" --> "*" Notification : recipient
    User "1" --> "*" PaymentTransaction : transactions
    User "1" --> "*" CandidateContact : hrUser / candidate

    Company "1" --> "*" CompanyVerification : companyVerifications
    Company "1" --> "*" Job : jobs
    Company "1" --> "*" CandidateContact : contacts

    Job "1" --> "*" Resume : resumes
    Job "*" o-- "*" Skill : skills

    CandidateProfile "1" --> "*" Project : projects
    CandidateProfile "*" o-- "*" Skill : skills
    CandidateProfile "1" ..> "*" ProfileUnlock : profileId

    PaymentPackage "1" --> "*" PaymentTransaction : transactions
    BlogCategory "1" --> "*" Blog : blogs

    %% ===== ENUMERATIONS =====
    class EUserRole {
        <<enumeration>>
        ROLE_CANDIDATE
        ROLE_EMPLOYER
        ROLE_ADMIN
    }

    class Estatus {
        <<enumeration>>
        PENDING
        REVIEWING
        APPROVED
        REJECTED
        SUCCESS
    }

    class EJobLevel {
        <<enumeration>>
        INTERN
        FRESHER
        JUNIOR
    }

    class EJobStatus {
        <<enumeration>>
        PENDING
        OPEN
        CLOSED
        EXPIRED
        REJECTED
    }

    class ETypeJob {
        <<enumeration>>
        FULL_TIME
        PART_TIME
        REMOTE
        HYBRID
    }

    class NotificationType {
        <<enumeration>>
        JOB_APPLICATION
        RESUME_REVIEWING
        CANDIDATE_CONTACT
        JOB_APPROVED
        JOB_REJECTED
        COMPANY_VERIFICATION_APPROVED
        COMPANY_VERIFICATION_REJECTED
    }
```
