```mermaid
classDiagram
    direction TB

    %% ===== CORE ENTITIES =====
    class User {
        +id : Long
        +fullName : String
        +email : String
        +password : String
        +profileImageUrl : String
        +isActive : Boolean
        +activationToken : String
        +points : Integer
        +role : EUserRole
        +createdAt : LocalDateTime
        +updatedAt : LocalDateTime
    }

    class Company {
        +id : Long
        +companyName : String
        +website : String
        +description : String
        +address : String
        +logoUrl : String
        +isDeleted : boolean
        +active : boolean
        +createdAt : LocalDateTime
        +updatedAt : LocalDateTime
    }

    class CompanyVerification {
        +id : Long
        +status : Estatus
        +taxCode : String
        +businessLicenseUrl : String
        +businessLicenseUrls : List~String~
        +rejectReason : String
        +createdAt : LocalDateTime
    }

    class Job {
        +id : Long
        +name : String
        +location : String
        +salary : Double
        +level : EJobLevel
        +status : EJobStatus
        +typeJob : ETypeJob
        +description : String
        +requirement : String
        +otherSkills : List~String~
        +startDate : LocalDate
        +endDate : LocalDate
        +isActive : boolean
        +createdAt : LocalDateTime
        +updatedAt : LocalDateTime
    }

    class Resume {
        +id : Long
        +email : String
        +url : String
        +status : Estatus
        +createdAt : LocalDateTime
        +updatedAt : LocalDateTime
    }

    class CandidateProfile {
        +id : Long
        +title : String
        +yearsOfExperience : Integer
        +isOpenToWork : Boolean
        +createdAt : LocalDateTime
        +updatedAt : LocalDateTime
    }

    class Project {
        +id : Long
        +projectName : String
        +startDate : LocalDate
        +endDate : LocalDate
        +description : String
        +linkProjects : List~String~
    }

    class Skill {
        +id : Long
        +name : String
        +createdAt : LocalDateTime
        +updatedAt : LocalDateTime
    }

    class ProfileUnlock {
        +id : Long
        +employerId : Long
        +profileId : Long
        +unlockedAt : LocalDateTime
    }

    class CandidateContact {
        +id : Long
        +subject : String
        +message : String
        +contactEmail : String
        +createdAt : LocalDateTime
    }

    class Notification {
        +id : Long
        +type : NotificationType
        +title : String
        +message : String
        +referenceId : Long
        +referenceType : String
        +isRead : boolean
        +createdAt : LocalDateTime
    }

    class PaymentPackage {
        +id : Long
        +name : String
        +points : Integer
        +price : BigDecimal
        +isActive : Boolean
        +createdAt : LocalDateTime
        +updatedAt : LocalDateTime
    }

    class PaymentTransaction {
        +id : Long
        +stripeSessionId : String
        +packageName : String
        +pointsAwarded : Integer
        +amount : BigDecimal
        +currency : String
        +status : Estatus
        +createdAt : LocalDateTime
    }

    class BlogCategory {
        +id : Long
        +categoryName : String
    }

    class Blog {
        +id : Long
        +title : String
        +content : String
        +time : String
        +published : boolean
        +image : String
    }

    %% ===== RELATIONSHIPS (1-WAY CLEAN FLOW) =====
    User "1" --> "0..1" Company
    User "1" *-- "0..1" CandidateProfile
    User "1" --> "*" Resume
    User "1" --> "*" Notification
    User "1" --> "*" PaymentTransaction
    User "1" --> "*" CandidateContact

    Company "1" *-- "*" CompanyVerification
    Company "1" --> "*" Job
    Company "1" --> "*" CandidateContact

    Job "1" --> "*" Resume
    Job "*" o-- "*" Skill

    CandidateProfile "1" *-- "*" Project
    CandidateProfile "*" o-- "*" Skill
    CandidateProfile "1" ..> "*" ProfileUnlock

    PaymentPackage "1" --> "*" PaymentTransaction
    BlogCategory "1" --> "*" Blog

    %% ===== ENUM DEPENDENCIES =====
    User ..> EUserRole
    Job ..> EJobLevel
    Job ..> EJobStatus
    Job ..> ETypeJob
    Resume ..> Estatus
    CompanyVerification ..> Estatus
    PaymentTransaction ..> Estatus
    Notification ..> NotificationType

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
