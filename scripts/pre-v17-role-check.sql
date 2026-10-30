-- Run on a database still at Flyway version 16 (the baseline) BEFORE migrating to the single-role model (V17):
--   psql -h 127.0.0.1 -p <port> -U <migration user> -d <database> -f scripts/pre-v17-role-check.sql
-- V17 gives every account exactly ONE role. The demo fixtures are mapped by e-mail (admin, support, seller-a/b, buyer-a/b). Any OTHER account that holds
-- zero or several roles is NOT guessed: V17 aborts and lists the user ids. This report shows them first, so a human can decide.
--
-- Resolution for an account that holds several roles (decide per account, then run the statements yourself; V17 never picks for you):
--   delete from user_roles where user_id = '<user id>' and role_id = (select id from roles where code = '<role to drop>');
-- (an account that was BUYER + SELLER keeps SELLER if it sells, BUYER otherwise; the dropped role's history stays untouched).
-- An account with no role at all: insert the one role it should have into user_roles.

\echo '== accounts with a number of roles other than 1 (V17 would abort on these unless they are demo fixtures) =='
select u.id, u.email, u.status, coalesce(string_agg(r.code, ',' order by r.code), '(none)') as roles, count(r.id) as role_count
  from users u
  left join user_roles ur on ur.user_id = u.id
  left join roles r on r.id = ur.role_id
 group by u.id, u.email, u.status
having count(r.id) <> 1
 order by u.email;

\echo '== role distribution of accounts with exactly one role =='
select r.code, count(*) as accounts
  from users u join user_roles ur on ur.user_id = u.id join roles r on r.id = ur.role_id
 where u.id in (select user_id from user_roles group by user_id having count(*) = 1)
 group by r.code order by r.code;
