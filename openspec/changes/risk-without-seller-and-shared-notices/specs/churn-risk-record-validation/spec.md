## Purpose

Says which portal churn-risk records reach the manager's list, so one incomplete record neither breaks the list nor hides a customer the portal shows.

## ADDED Requirements

### Requirement: Portal customer without a seller is accepted

A portal customer record whose seller is a blank string or `null` SHALL pass the record check with the seller named "Sem vendedor", and SHALL NOT be counted as a record with a problem. This is an exception to the "Record check" requirement of the `churn-risk-portal-data` change, which asks for a non-blank seller: the portal sends a blank seller (the API's `seller` is always text); `null` is accepted defensively. Both are adapted to "Sem vendedor" before the check. The exception covers the portal's answer only. A record with no seller field at all, or with a seller that is neither text nor `null`, SHALL still be left out and counted.

#### Scenario: Blank or null seller

- **WHEN** the portal reports 3 customers at high risk and one of them has the seller `""`, `"   "` or `null`
- **THEN** the list holds the 3 customers, that one under "Sem vendedor", no record is reported as a problem, and the count of listed high-risk customers matches the portal's count

#### Scenario: Missing or non-text seller

- **WHEN** a portal record has no seller field, or a numeric seller
- **THEN** that record is left out and counted in the record-problem notice
