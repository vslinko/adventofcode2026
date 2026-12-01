/// Multiplies the three most frequent values in 0..1000, preferring smaller values on ties.
pub fn part1(input: &str) -> i32 {
    solve::<true>(input)
}

/// Multiplies the three least frequent values in 0..1000, preferring smaller values on ties.
pub fn part2(input: &str) -> i32 {
    solve::<false>(input)
}

fn solve<const MOST: bool>(input: &str) -> i32 {
    let counts = frequencies(input);
    let mut best = [(usize::MAX, 0); 3];

    // Ascending values and strict comparisons keep the smaller value on ties.
    for (value, count) in counts.into_iter().enumerate() {
        if count == 0 {
            continue;
        }

        let rank = if MOST { usize::MAX - count } else { count };
        let entry = (rank, value as i32);
        if rank < best[0].0 {
            best[2] = best[1];
            best[1] = best[0];
            best[0] = entry;
        } else if rank < best[1].0 {
            best[2] = best[1];
            best[1] = entry;
        } else if rank < best[2].0 {
            best[2] = entry;
        }
    }

    assert!(
        best[2].0 != usize::MAX,
        "at least three distinct values required"
    );
    best[0].1 * best[1].1 * best[2].1
}

fn frequencies(input: &str) -> [usize; 1000] {
    let mut counts = [0; 1000];
    let mut number = 0;
    let mut has_digits = false;

    for c in input.bytes() {
        match c {
            b'0'..=b'9' => {
                number = number * 10 + usize::from(c - b'0');
                has_digits = true;
            }
            b'\n' if has_digits => {
                counts[number] += 1;
                number = 0;
                has_digits = false;
            }
            _ => {}
        }
    }

    if has_digits {
        counts[number] += 1;
    }

    counts
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs::read_to_string;

    #[test]
    fn test_day1_part1() {
        let prod_input = read_to_string("./inputs/1.txt").unwrap();
        let prod_output = read_to_string("./outputs/1p1.txt").unwrap();
        assert_eq!(part1(&prod_input).to_string(), prod_output);
    }

    #[test]
    fn test_day1_part2() {
        let prod_input = read_to_string("./inputs/1.txt").unwrap();
        let prod_output = read_to_string("./outputs/1p2.txt").unwrap();
        assert_eq!(part2(&prod_input).to_string(), prod_output);
    }
}
